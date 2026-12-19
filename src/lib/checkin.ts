/**
 * Rotating meeting check-in codes.
 *
 * The officer's phone shows a QR code that changes every 30 seconds. Each code is
 * derived from the event id, a chapter secret and the current 30-second window,
 * so a screenshot shared to the group chat stops working almost immediately.
 *
 * NOTE: with no backend this is a deterrent, not real security. When the chapter
 * moves to a server (see docs/ROADMAP.md) validation should happen server-side.
 */
const CHAPTER_SECRET = 'cata-cougars-skillsusa';
export const WINDOW_MS = 30_000;
const PREFIX = 'CATASKILLS';

function hash(str: string) {
  // FNV-1a 32-bit
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(-6);
}

export const windowAt = (t = Date.now()) => Math.floor(t / WINDOW_MS);

export const codeFor = (eventId: string, win = windowAt()) => hash(`${eventId}:${CHAPTER_SECRET}:${win}`);

export const payloadFor = (eventId: string, win = windowAt()) => `${PREFIX}|${eventId}|${codeFor(eventId, win)}`;

export type CheckinResult = { ok: true; eventId: string } | { ok: false; reason: string };

/** Validate a scanned QR payload, or a 6-char code typed manually for a given event. */
export function validate(input: string, fallbackEventId?: string): CheckinResult {
  const raw = input.trim();
  let eventId = fallbackEventId;
  let code = raw.toUpperCase();
  if (raw.startsWith(PREFIX)) {
    const parts = raw.split('|');
    if (parts.length !== 3) return { ok: false, reason: 'That QR code isn’t a CATA SkillsUSA check-in.' };
    eventId = parts[1];
    code = parts[2];
  }
  if (!eventId) return { ok: false, reason: 'Pick the meeting you’re checking in to.' };
  const now = windowAt();
  // Accept the current and previous window to allow for clock drift / slow scans.
  if (code === codeFor(eventId, now) || code === codeFor(eventId, now - 1)) return { ok: true, eventId };
  return { ok: false, reason: 'Code expired or incorrect — scan the live code on the officer’s screen.' };
}
