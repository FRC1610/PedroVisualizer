import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  brakingDeceleration,
  parseTuning,
  type TuningField,
} from "../src/utils/tuningImport";

const valueOf = (text: string, field: TuningField) =>
  parseTuning(text).values.find((value) => value.field === field);

describe("parseTuning", () => {
  it("reads a Foresight Constants.java", () => {
    const text = readFileSync(
      new URL("./fixtures/foresight-constants.java.txt", import.meta.url),
      "utf8",
    );
    const result = parseTuning(text);
    expect(result.library).toBe("Pedro Pathing (Foresight tuner)");
    expect(valueOf(text, "forwardVelocity")?.value).toBeCloseTo(80.1014, 3);
    expect(valueOf(text, "strafeVelocity")?.value).toBeCloseTo(60.4149, 3);

    const decel = valueOf(text, "maxDeceleration")!;
    expect(decel.source).toBe("forward braking coefficients");
    expect(decel.recommended).toBe(true);
    // 80.1 in/s over 0.1022·80.1 + 0.00242·80.1² ≈ 23.7 in.
    expect(decel.value).toBeCloseTo(135.3, 0);
  });

  it("reads the tuner's list of results", () => {
    const text = [
      "maxAchievableForwardVelocity: 70",
      "maxAchievableStrafeVelocity: 55.5",
      "naturalForwardDeceleration: 30",
      "forwardBrakingLinearCoefficient: 0.1",
      "forwardBrakingQuadraticCoefficient: 0.002",
    ].join("\n");
    expect(valueOf(text, "forwardVelocity")?.value).toBe(70);
    expect(valueOf(text, "strafeVelocity")?.value).toBe(55.5);
    expect(valueOf(text, "maxDeceleration")?.value).toBeCloseTo(
      brakingDeceleration(70, 0.1, 0.002)!,
    );
  });

  it("reads JSON", () => {
    const text = JSON.stringify({
      maxAchievableForwardVelocity: 81,
      maxAchievableStrafeVelocity: 62,
    });
    expect(valueOf(text, "forwardVelocity")?.value).toBe(81);
    expect(valueOf(text, "strafeVelocity")?.value).toBe(62);
  });

  it("reads Pedro Pathing 2 constants and doesn't recommend coasting", () => {
    const text = `
      public static FollowerConstants followerConstants = new FollowerConstants()
          .mass(12.5)
          .forwardZeroPowerAcceleration(-41.278)
          .lateralZeroPowerAcceleration(-59.7819);
      public static MecanumConstants driveConstants = new MecanumConstants()
          .maxPower(1)
          .xVelocity(78.2613)
          .yVelocity(61.2465);
    `;
    const result = parseTuning(text);
    expect(result.library).toBe("Pedro Pathing 2");
    expect(valueOf(text, "forwardVelocity")?.value).toBe(78.2613);
    expect(valueOf(text, "strafeVelocity")?.value).toBe(61.2465);
    const decel = valueOf(text, "maxDeceleration")!;
    expect(decel.value).toBe(41.278);
    expect(decel.recommended).toBe(false);
    expect(decel.note).toMatch(/coasting/);
  });

  it("reads Pedro Pathing 1 constants", () => {
    const text = `
      FollowerConstants.xMovement = 57.8741;
      FollowerConstants.yMovement = 52.295;
    `;
    expect(parseTuning(text).library).toBe("Pedro Pathing 1");
    expect(valueOf(text, "forwardVelocity")?.value).toBe(57.8741);
    expect(valueOf(text, "strafeVelocity")?.value).toBe(52.295);
  });

  it("skips commented-out values", () => {
    const text = `
      // .xVelocity(40)
      /* .yVelocity(30) */
      .xVelocity(80)
    `;
    expect(valueOf(text, "forwardVelocity")?.value).toBe(80);
    expect(valueOf(text, "strafeVelocity")).toBeUndefined();
  });

  it("finds nothing in unrelated text", () => {
    expect(parseTuning("hello, robot").values).toEqual([]);
    expect(parseTuning("hello, robot").library).toBeNull();
    expect(parseTuning(".xVelocity(0)").values).toEqual([]);
  });
});
