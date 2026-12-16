/**
 * The Introduction tour opens once per browser, after the first-run window.
 * This key is set once it has been closed, by Done, Skip or X.
 */
export const INTRODUCTION_STORAGE_KEY = "introductionSeen";

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

/** Whether this browser hasn't seen the Introduction yet. */
export function introductionNeeded(storage?: Storage): boolean {
  try {
    // Reading localStorage itself throws where storage is blocked.
    return (
      (storage ?? localStorage).getItem(INTRODUCTION_STORAGE_KEY) !== "true"
    );
  } catch {
    // Without storage it would open on every visit; skip it instead.
    return false;
  }
}

/** Records that the Introduction was seen, so it doesn't open again. */
export function markIntroductionSeen(storage?: Storage) {
  try {
    (storage ?? localStorage).setItem(INTRODUCTION_STORAGE_KEY, "true");
  } catch {
    // Storage unavailable: nothing to remember it in.
  }
}
