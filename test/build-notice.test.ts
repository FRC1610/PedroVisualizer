import { describe, expect, it } from "vitest";
import {
  acknowledgeNotice,
  NOTICE_STORAGE_KEY,
  noticeNeeded,
} from "../src/utils/buildNotice";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe("first-run window", () => {
  it("shows on the first visit", () => {
    expect(noticeNeeded("27248.2026.4", memoryStorage())).toBe(true);
  });

  it("stays hidden after it's acknowledged for this version", () => {
    const storage = memoryStorage();
    acknowledgeNotice("27248.2026.4", storage);
    expect(noticeNeeded("27248.2026.4", storage)).toBe(false);
  });

  it("shows again when the version changes", () => {
    const storage = memoryStorage();
    acknowledgeNotice("27248.2026.4", storage);
    expect(noticeNeeded("27248.2026.5", storage)).toBe(true);
  });

  it("shows once more for browsers that stored the old flag", () => {
    const storage = memoryStorage({ [NOTICE_STORAGE_KEY]: "true" });
    expect(noticeNeeded("27248.2026.4", storage)).toBe(true);
  });

  it("shows when storage can't be read", () => {
    const storage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(noticeNeeded("27248.2026.4", storage)).toBe(true);
    expect(() => acknowledgeNotice("27248.2026.4", storage)).not.toThrow();
  });
});
