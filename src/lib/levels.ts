/** "Level UP" progression — named after the path from apprentice to champion. */
export const Levels = [
  { lvl: 1, name: 'Apprentice', min: 0 },
  { lvl: 2, name: 'Builder', min: 100 },
  { lvl: 3, name: 'Technician', min: 250 },
  { lvl: 4, name: 'Specialist', min: 450 },
  { lvl: 5, name: 'Journeyman', min: 700 },
  { lvl: 6, name: 'Master', min: 1000 },
  { lvl: 7, name: 'Champion', min: 1400 },
  { lvl: 8, name: 'Legend', min: 2000 },
] as const;

export function levelFor(points: number) {
  let idx = 0;
  Levels.forEach((l, i) => {
    if (points >= l.min) idx = i;
  });
  const cur = Levels[idx];
  const next = Levels[idx + 1];
  const progress = next ? (points - cur.min) / (next.min - cur.min) : 1;
  return { ...cur, next, progress, toNext: next ? next.min - points : 0 };
}

export const PointValues = {
  checkin: 25,
  rsvp: 5,
  quizCorrect: 2,
  quizPerfect: 20,
  creedSection: 10,
  checklistItem: 5,
  powStep: 15,
  dailyStreak: 10,
} as const;
