import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AcademyId } from '@/data/cata';
import { SeedEvents, type ChapterEvent } from '@/data/calendar';
import type { DeckId } from '@/data/quiz';
import type { PowCategoryId } from '@/data/skillsusa';
import { PointValues } from '@/lib/levels';

export type Role = 'member' | 'officer' | 'advisor';

export type Profile = {
  name: string;
  grade: string;
  academy: AcademyId;
  role: Role;
  officerTitle?: string;
  contestId?: string;
};

export type LedgerEntry = { id: string; label: string; pts: number; at: string; icon?: string };

export type Announcement = { id: string; title: string; body: string; at: string; author: string; pinned?: boolean; sample?: boolean };

export type PowActivity = {
  id: string;
  category: PowCategoryId;
  title: string;
  element: string;
  step: number; // 0..4 (4 = all steps complete)
  date?: string;
  notes?: string;
  sample?: boolean;
};

type State = {
  onboarded: boolean;
  profile: Profile;
  ledger: LedgerEntry[];
  checkins: Record<string, string>;
  rsvps: Record<string, boolean>;
  reminders: Record<string, string>;
  checklists: Record<string, Record<string, boolean>>;
  saved: string[];
  quiz: { answered: number; correct: number; best: Partial<Record<DeckId | 'mixed', number>>; days: string[] };
  creed: number[]; // mastery 0..3 per creed section
  events: ChapterEvent[];
  announcements: Announcement[];
  pow: PowActivity[];
  officers: Record<string, string>;
  readAnnouncements: string[];
};

type Actions = {
  completeOnboarding: (p: Profile) => void;
  updateProfile: (p: Partial<Profile>) => void;
  award: (label: string, pts: number, icon?: string, dedupeKey?: string) => boolean;
  checkIn: (eventId: string) => boolean;
  toggleRsvp: (eventId: string) => void;
  setReminder: (eventId: string, notifId: string | null) => void;
  toggleChecklist: (contestId: string, itemId: string) => void;
  toggleSaved: (contestId: string) => void;
  recordQuiz: (deck: DeckId | 'mixed', correct: number, total: number) => void;
  setCreedMastery: (section: number, level: number) => void;
  addEvent: (e: Omit<ChapterEvent, 'id'>) => void;
  removeEvent: (id: string) => void;
  postAnnouncement: (a: Omit<Announcement, 'id' | 'at'>) => void;
  removeAnnouncement: (id: string) => void;
  markRead: (ids: string[]) => void;
  addPow: (a: Omit<PowActivity, 'id' | 'step'>) => void;
  advancePow: (id: string) => void;
  removePow: (id: string) => void;
  setOfficer: (role: string, name: string) => void;
  signOut: () => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const today = () => new Date().toISOString().slice(0, 10);

const initial: State = {
  onboarded: false,
  profile: { name: '', grade: '10', academy: 'other', role: 'member' },
  ledger: [],
  checkins: {},
  rsvps: {},
  reminders: {},
  checklists: {},
  saved: [],
  quiz: { answered: 0, correct: 0, best: {}, days: [] },
  creed: [0, 0, 0, 0, 0, 0],
  events: SeedEvents,
  announcements: [
    {
      id: 'a-welcome',
      title: 'Welcome to the CATA SkillsUSA app 🐾',
      body: 'Check in at meetings, prep for your contest and climb the Level UP leaderboard. Officers can post updates right here.',
      at: '2026-12-18T12:00:00.000Z',
      author: 'Chapter Officers',
      pinned: true,
      sample: true,
    },
    {
      id: 'a-dues',
      title: 'Membership dues — March 1 national deadline',
      body: 'You must be a paid member to compete at Regionals, State and Nationals. See the advisor to get registered.',
      at: '2026-12-17T15:00:00.000Z',
      author: 'Treasurer',
      sample: true,
    },
  ],
  pow: [
    { id: 'p1', category: 'advocacy', title: 'SkillsUSA Week spirit days', element: 'Communication', step: 1, date: '2027-02-01', sample: true },
    { id: 'p2', category: 'workplace', title: 'Mock Interview Night', element: 'Professionalism', step: 1, date: '2027-01-21', sample: true },
    { id: 'p3', category: 'community', title: 'Union County food drive', element: 'Service Orientation', step: 0, date: '2027-02-13', sample: true },
    { id: 'p4', category: 'leadership', title: 'Officer parliamentary procedure training', element: 'Leadership', step: 2, sample: true },
  ],
  officers: {},
  readAnnouncements: [],
};

export const useApp = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,

      completeOnboarding: (p) => {
        set({ onboarded: true, profile: p });
        get().award('Joined CATA SkillsUSA', 50, 'rocket', 'join');
      },

      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      award: (label, pts, icon, dedupeKey) => {
        const id = dedupeKey ?? uid();
        if (dedupeKey && get().ledger.some((l) => l.id === dedupeKey)) return false;
        set((s) => ({ ledger: [{ id, label, pts, icon, at: new Date().toISOString() }, ...s.ledger] }));
        return true;
      },

      checkIn: (eventId) => {
        if (get().checkins[eventId]) return false;
        const ev = get().events.find((e) => e.id === eventId);
        set((s) => ({ checkins: { ...s.checkins, [eventId]: new Date().toISOString() } }));
        get().award(`Checked in: ${ev?.title ?? 'Meeting'}`, ev?.points ?? PointValues.checkin, 'qr-code', `checkin:${eventId}`);
        return true;
      },

      toggleRsvp: (eventId) => {
        const going = !get().rsvps[eventId];
        set((s) => ({ rsvps: { ...s.rsvps, [eventId]: going } }));
        if (going) get().award('RSVP’d to an event', PointValues.rsvp, 'calendar', `rsvp:${eventId}`);
      },

      setReminder: (eventId, notifId) =>
        set((s) => {
          const r = { ...s.reminders };
          if (notifId) r[eventId] = notifId;
          else delete r[eventId];
          return { reminders: r };
        }),

      toggleChecklist: (contestId, itemId) => {
        const cur = get().checklists[contestId]?.[itemId] ?? false;
        set((s) => ({ checklists: { ...s.checklists, [contestId]: { ...s.checklists[contestId], [itemId]: !cur } } }));
        if (!cur) get().award('Contest prep step done', PointValues.checklistItem, 'checkbox', `chk:${contestId}:${itemId}`);
      },

      toggleSaved: (contestId) =>
        set((s) => ({ saved: s.saved.includes(contestId) ? s.saved.filter((x) => x !== contestId) : [...s.saved, contestId] })),

      recordQuiz: (deck, correct, total) => {
        const d = today();
        const s = get();
        const pct = Math.round((correct / Math.max(total, 1)) * 100);
        const firstToday = !s.quiz.days.includes(d);
        set({
          quiz: {
            answered: s.quiz.answered + total,
            correct: s.quiz.correct + correct,
            best: { ...s.quiz.best, [deck]: Math.max(s.quiz.best[deck] ?? 0, pct) },
            days: firstToday ? [...s.quiz.days, d].slice(-60) : s.quiz.days,
          },
        });
        get().award(`PDT practice: ${correct}/${total}`, correct * PointValues.quizCorrect, 'school');
        if (pct === 100 && total >= 8) get().award('Perfect PDT round', PointValues.quizPerfect, 'star');
        if (firstToday) get().award('Daily study streak', PointValues.dailyStreak, 'flame', `streak:${d}`);
      },

      setCreedMastery: (section, level) => {
        const prev = get().creed[section] ?? 0;
        set((s) => {
          const c = [...s.creed];
          c[section] = Math.max(prev, level);
          return { creed: c };
        });
        if (level > prev) get().award(`Creed belief ${section + 1} — level ${level}`, PointValues.creedSection, 'book', `creed:${section}:${level}`);
      },

      addEvent: (e) => set((s) => ({ events: [...s.events, { ...e, id: `u-${uid()}` }] })),
      removeEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      postAnnouncement: (a) =>
        set((s) => ({ announcements: [{ ...a, id: uid(), at: new Date().toISOString() }, ...s.announcements] })),
      removeAnnouncement: (id) => set((s) => ({ announcements: s.announcements.filter((a) => a.id !== id) })),
      markRead: (ids) => set((s) => ({ readAnnouncements: Array.from(new Set([...s.readAnnouncements, ...ids])) })),

      addPow: (a) => set((s) => ({ pow: [...s.pow, { ...a, id: uid(), step: 0 }] })),
      advancePow: (id) => {
        const act = get().pow.find((p) => p.id === id);
        if (!act || act.step >= 4) return;
        set((s) => ({ pow: s.pow.map((p) => (p.id === id ? { ...p, step: p.step + 1 } : p)) }));
        get().award(`Program of Work: ${act.title}`, PointValues.powStep, 'construct', `pow:${id}:${act.step}`);
      },
      removePow: (id) => set((s) => ({ pow: s.pow.filter((p) => p.id !== id) })),

      setOfficer: (role, name) => set((s) => ({ officers: { ...s.officers, [role]: name } })),

      // Signing out clears the member's identity and personal progress on this device,
      // but keeps chapter content (events, announcements, Program of Work, officers).
      signOut: () =>
        set((s) => ({ ...initial, events: s.events, announcements: s.announcements, pow: s.pow, officers: s.officers })),

      reset: () => set({ ...initial }),
    }),
    {
      name: 'cata-skillsusa-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      // v2: real meeting schedule (Fridays 8:20–8:50, library). Refresh seed events, keep officer-added ones.
      migrate: (persisted, from) => {
        const s = persisted as State;
        if (from < 2) return { ...s, events: [...SeedEvents, ...(s.events ?? []).filter((e) => e.id.startsWith('u-'))] };
        return s;
      },
    },
  ),
);

export const usePoints = () => useApp((s) => s.ledger.reduce((sum, l) => sum + l.pts, 0));

/** Consecutive-day study streak ending today or yesterday. */
export function streakFrom(days: string[]) {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
