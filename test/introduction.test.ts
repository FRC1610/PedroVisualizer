import { describe, expect, it } from "vitest";
import {
  INTRODUCTION_STORAGE_KEY,
  introductionNeeded,
  markIntroductionSeen,
} from "../src/utils/introduction";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe("introduction", () => {
  it("is needed until it has been seen", () => {
    const storage = memoryStorage();
    expect(introductionNeeded(storage)).toBe(true);
    markIntroductionSeen(storage);
    expect(storage.getItem(INTRODUCTION_STORAGE_KEY)).toBe("true");
    expect(introductionNeeded(storage)).toBe(false);
  });

  it("is skipped when storage throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(introductionNeeded(broken)).toBe(false);
    expect(() => markIntroductionSeen(broken)).not.toThrow();
  });
});
