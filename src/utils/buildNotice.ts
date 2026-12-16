/**
 * The first-run window shows until it's acknowledged for the running
 * version. This key holds the last version acknowledged in this browser.
 * Older builds stored "true"; that doesn't match a version, so the window
 * shows once more for them.
 */
export const NOTICE_STORAGE_KEY = "customBuildNoticeAcknowledged";

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

/** Whether the window should show for `version`. */
export function noticeNeeded(version: string, storage?: Storage): boolean {
  try {
    // Reading localStorage itself throws where storage is blocked.
    return (storage ?? localStorage).getItem(NOTICE_STORAGE_KEY) !== version;
  } catch {
    return true;
  }
}

/** Records that `version`'s window was acknowledged. */
export function acknowledgeNotice(version: string, storage?: Storage) {
  try {
    (storage ?? localStorage).setItem(NOTICE_STORAGE_KEY, version);
  } catch {
    // Storage unavailable: the window shows again on the next visit.
  }
}
