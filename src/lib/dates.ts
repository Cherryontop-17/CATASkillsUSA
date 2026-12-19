import type { ChapterEvent } from '@/data/calendar';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const monthShort = (d: Date) => MONTHS[d.getMonth()];
export const dayShort = (d: Date) => DAYS[d.getDay()];

export function fmtTime(d: Date) {
  let h = d.getHours();
  const m = d.getMinutes();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m.toString().padStart(2, '0')} ${ap}`;
}

export function fmtDate(d: Date, withDay = true) {
  return `${withDay ? dayShort(d) + ', ' : ''}${monthShort(d)} ${d.getDate()}`;
}

export function fmtEventWhen(e: ChapterEvent) {
  const s = new Date(e.start);
  if (e.tba) return `${monthShort(s)} ${s.getFullYear()} · Dates TBA`;
  const end = e.end ? new Date(e.end) : undefined;
  if (e.allDay) {
    if (end && end.toDateString() !== s.toDateString()) return `${fmtDate(s, false)} – ${fmtDate(end, false)}`;
    return fmtDate(s);
  }
  return `${fmtDate(s)} · ${fmtTime(s)}${end ? ` – ${fmtTime(end)}` : ''}`;
}

export const isPast = (e: ChapterEvent) => new Date(e.end ?? e.start).getTime() < Date.now();

export const sortByStart = (a: ChapterEvent, b: ChapterEvent) => new Date(a.start).getTime() - new Date(b.start).getTime();

export function upcoming(events: ChapterEvent[]) {
  return events.filter((e) => !isPast(e)).sort(sortByStart);
}

/** Is the event happening now (or within the check-in window: 30 min before → end)? */
export function isCheckinOpen(e: ChapterEvent, now = Date.now()) {
  const s = new Date(e.start).getTime();
  const end = e.end ? new Date(e.end).getTime() : s + 2 * 3600_000;
  return now >= s - 30 * 60_000 && now <= end + 15 * 60_000;
}

export function countdownParts(target: Date, now = Date.now()) {
  let ms = Math.max(0, target.getTime() - now);
  const days = Math.floor(ms / 86_400_000);
  ms -= days * 86_400_000;
  const hours = Math.floor(ms / 3_600_000);
  ms -= hours * 3_600_000;
  const mins = Math.floor(ms / 60_000);
  ms -= mins * 60_000;
  const secs = Math.floor(ms / 1000);
  return { days, hours, mins, secs };
}

export function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60_000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return fmtDate(new Date(iso), false);
}

export const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
