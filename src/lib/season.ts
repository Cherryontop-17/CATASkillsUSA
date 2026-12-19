import { SeedEvents, type ChapterEvent } from '@/data/calendar';

/** The four competition stops of the season, in order. */
export const STOP_IDS = [
  { id: 'c-local', key: 'local', label: 'CATA Local Championships', short: 'Local Champs' },
  { id: 's-region', key: 'regionals', label: 'NC Regional Championships', short: 'Regionals' },
  { id: 's-slc', key: 'state', label: 'NC State Conference', short: 'State' },
  { id: 'n-nlsc', key: 'nationals', label: 'Nationals · Atlanta', short: 'Nationals' },
] as const;

export type StopKey = (typeof STOP_IDS)[number]['key'];

export type Stop = (typeof STOP_IDS)[number] & { date: Date; tba: boolean; event: ChapterEvent };

/** Season stops with their dates, read from the chapter calendar (falls back to seed data). */
export function seasonStops(events: ChapterEvent[]): Stop[] {
  return STOP_IDS.map((s) => {
    const event = events.find((e) => e.id === s.id) ?? SeedEvents.find((e) => e.id === s.id)!;
    return { ...s, event, date: new Date(event.start), tba: !!event.tba };
  });
}

export const SEASON_START = new Date(2026, 7, 1);

export function splitMs(ms: number) {
  const d = Math.max(0, ms);
  return {
    days: Math.floor(d / 86_400_000),
    hours: Math.floor((d % 86_400_000) / 3_600_000),
    minutes: Math.floor((d % 3_600_000) / 60_000),
    seconds: Math.floor((d % 60_000) / 1000),
  };
}
