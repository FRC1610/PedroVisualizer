import type { RobotConfig } from "../types";

/**
 * Reads a robot's measured motion out of Pedro Pathing tuning output: the
 * code the tuner prints, a Constants.java or .kt file, or a list of results.
 * Handles the Foresight tuner (com.pedropathing.ivy) and Pedro Pathing 1 and 2.
 */

export type TuningField = keyof Pick<
  RobotConfig,
  "forwardVelocity" | "strafeVelocity" | "maxDeceleration"
>;

export interface TuningValue {
  field: TuningField;
  value: number;
  /** What it came from, as written in the tuning output. */
  source: string;
  /** Why it may not fit, shown beside it. */
  note?: string;
  /** Whether to apply it unless the user says otherwise. */
  recommended: boolean;
}

export interface TuningResult {
  /** The Pedro Pathing version the text looks like, if any. */
  library: string | null;
  values: TuningValue[];
}

const NUMBER = String.raw`(-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)`;

const COASTING_NOTE =
  "Measured coasting with no power. The robot brakes harder than this, so paths would end slower than they do.";

/** Code without its comments, so a commented-out old value isn't read. */
function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
}

/**
 * The number given to `name`, whichever way it is written:
 * `name.set(1)`, `.name(1)`, `name = 1`, `name: 1` or `"name": 1`.
 */
function valueOf(text: string, name: string): number | null {
  const pattern = new RegExp(
    String.raw`\b${name}\b["']?\s*(?:\.set\s*\(|\(|=|:)\s*${NUMBER}`,
  );
  const match = pattern.exec(text);
  return match ? Number(match[1]) : null;
}

/** The first and second numbers of `name.set(Matrix.diag(a, b))`. */
function diagonalOf(text: string, name: string): [number, number] | null {
  const pattern = new RegExp(
    String.raw`\b${name}\s*\.set\s*\(\s*Matrix\.diag\s*\(\s*${NUMBER}\s*,\s*${NUMBER}`,
  );
  const match = pattern.exec(text);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

/** The first of several names that has a value. */
function firstOf(
  text: string,
  names: string[],
): { name: string; value: number } | null {
  for (const name of names) {
    const value = valueOf(text, name);
    if (value !== null && Number.isFinite(value)) return { name, value };
  }
  return null;
}

const plausibleSpeed = (value: number) => value > 0 && value < 500;

/** Average deceleration when braking from `speed` to a stop over a·v + b·v² inches. */
export function brakingDeceleration(
  speed: number,
  linear: number,
  quadratic: number,
): number | null {
  const distance = linear * speed + quadratic * speed * speed;
  if (!(speed > 0) || !(distance > 0)) return null;
  return (speed * speed) / (2 * distance);
}

function libraryOf(text: string): string | null {
  if (/maxAchievable(Forward|Strafe)Velocity|ForesightConfig/.test(text))
    return "Pedro Pathing (Foresight tuner)";
  if (/\b[xy]Velocity\b|MecanumConstants|FollowerConstants\s*\(/.test(text))
    return "Pedro Pathing 2";
  if (/\b[xy]Movement\b/.test(text)) return "Pedro Pathing 1";
  return null;
}

export function parseTuning(input: string): TuningResult {
  const text = withoutComments(input);
  const values: TuningValue[] = [];

  const forward = firstOf(text, [
    "maxAchievableForwardVelocity",
    "xVelocity",
    "xMovement",
  ]);
  if (forward && plausibleSpeed(forward.value)) {
    values.push({
      field: "forwardVelocity",
      value: forward.value,
      source: forward.name,
      recommended: true,
    });
  }

  const strafe = firstOf(text, [
    "maxAchievableStrafeVelocity",
    "yVelocity",
    "yMovement",
  ]);
  if (strafe && plausibleSpeed(Math.abs(strafe.value))) {
    values.push({
      field: "strafeVelocity",
      value: Math.abs(strafe.value),
      source: strafe.name,
      recommended: true,
    });
  }

  // Foresight brakes actively: stopping distance is a·v + b·v². Prefer that
  // over the coasting numbers, at the robot's top forward speed.
  const linear =
    diagonalOf(text, "linearBrakeCoefficients")?.[0] ??
    valueOf(text, "forwardBrakingLinearCoefficient");
  const quadratic =
    diagonalOf(text, "quadraticBrakeCoefficients")?.[0] ??
    valueOf(text, "forwardBrakingQuadraticCoefficient");
  const braking =
    forward && linear !== null && quadratic !== null
      ? brakingDeceleration(forward.value, linear, quadratic)
      : null;

  if (braking !== null && Number.isFinite(braking)) {
    values.push({
      field: "maxDeceleration",
      value: braking,
      source: "forward braking coefficients",
      note: `Average braking from ${round(forward!.value)} in/s to a stop.`,
      recommended: true,
    });
  } else {
    const coasting = firstOf(text, [
      "naturalForwardDeceleration",
      "forwardZeroPowerAcceleration",
    ]);
    if (coasting && coasting.value !== 0 && Math.abs(coasting.value) < 1000) {
      values.push({
        field: "maxDeceleration",
        value: Math.abs(coasting.value),
        source: coasting.name,
        note: COASTING_NOTE,
        recommended: false,
      });
    }
  }

  return { library: values.length ? libraryOf(text) : null, values };
}

/** Rounded to two decimals, as the Motion fields show it. */
export const round = (value: number) => Math.round(value * 100) / 100;
