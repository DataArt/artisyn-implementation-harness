/** The visitor's analytics choice, shared by every app on the site's origin. */
export type Choice = 'granted' | 'denied';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** One key for Web Explorer and Web Docs: both are served from the same origin. */
export const STORAGE_KEY = 'artisyn-harness.analytics-consent';

/** A choice older than this is asked for again. */
export const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

type ChoiceRecord = { v: 1; choice: Choice; at: number };

/**
 * The stored choice, or null when there is none to honour: missing, malformed, another
 * version, expired, or storage that cannot be read. Null means "ask", never "load".
 */
export function readChoice(storage: StorageLike | null, now: number): Choice | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const record = JSON.parse(raw) as Partial<ChoiceRecord>;
    if (record.v !== 1 || typeof record.at !== 'number') return null;
    if (record.choice !== 'granted' && record.choice !== 'denied') return null;
    // A future date would never expire; any same-origin site can write this key.
    if (record.at > now || now - record.at > MAX_AGE_MS) return null;
    return record.choice;
  } catch {
    return null;
  }
}

/** Stores the choice; false when storage is unavailable, so the caller can fail closed. */
export function writeChoice(storage: StorageLike | null, choice: Choice, now: number): boolean {
  if (!storage) return false;
  try {
    const record: ChoiceRecord = { v: 1, choice, at: now };
    storage.setItem(STORAGE_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}
