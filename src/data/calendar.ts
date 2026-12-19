/**
 * Seed calendar for 2026-27. National dates are from the official SkillsUSA
 * 2026-27 Advisor Guide / planning calendar. Chapter items are SAMPLES that
 * officers can edit or delete in-app. State/region dates are TBA until
 * SkillsUSA North Carolina publishes them.
 */

export type EventKind = 'chapter' | 'deadline' | 'national' | 'state' | 'competition' | 'service';

export type ChapterEvent = {
  id: string;
  title: string;
  kind: EventKind;
  start: string; // ISO
  end?: string; // ISO
  allDay?: boolean;
  location?: string;
  desc?: string;
  points?: number; // Level UP points for attending / checking in
  tba?: boolean;
  sample?: boolean;
  url?: string;
};

export const KindMeta: Record<EventKind, { label: string; color: string; icon: string }> = {
  chapter: { label: 'Chapter', color: '#DA291C', icon: 'people' },
  deadline: { label: 'Deadline', color: '#C8231A', icon: 'alarm' },
  national: { label: 'National', color: '#1D63B0', icon: 'flag' },
  state: { label: 'NC State', color: '#B88600', icon: 'location' },
  competition: { label: 'Competition', color: '#D9581C', icon: 'trophy' },
  service: { label: 'Service', color: '#1E9E63', icon: 'heart' },
};

const d = (s: string) => new Date(s).toISOString();

/** Weekly Friday meetings in the library, 8:20–8:50 AM. Every other week is a progress check. */
function fridayMeetings(): ChapterEvent[] {
  const out: ChapterEvent[] = [];
  const first = new Date(2027, 0, 8, 8, 20);
  for (let w = 0; w < 20; w++) {
    const start = new Date(first.getFullYear(), first.getMonth(), first.getDate() + w * 7, 8, 20);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 8, 50);
    const check = w % 2 === 0;
    out.push({
      id: `m-${start.toISOString().slice(0, 10)}`,
      title: check ? 'Chapter Meeting + Progress Check' : 'Chapter Meeting',
      kind: 'chapter',
      start: start.toISOString(),
      end: end.toISOString(),
      location: 'CATA Library',
      desc: check
        ? 'Weekly meeting plus bi-weekly event progress checks. Bring your contest work; your Competition Sergeants will review where you are.'
        : 'Weekly chapter meeting: announcements, committee work and contest prep time.',
      points: check ? 35 : 25,
    });
  }
  return out;
}

export const SeedEvents: ChapterEvent[] = [
  ...fridayMeetings(),
  // ---- Chapter (samples) ----
  { id: 'c-mock', title: 'Mock Interview Night', kind: 'chapter', start: d('2027-01-21T17:30:00'), end: d('2027-01-21T19:00:00'), location: 'CATA Media Center', desc: 'Workplace Experiences: practice interviews with local industry volunteers. Bring your resume.', points: 40, sample: true },
  { id: 'c-service', title: 'Union County Food Drive', kind: 'service', start: d('2027-02-13T09:00:00'), end: d('2027-02-13T12:00:00'), location: 'Monroe, NC', desc: 'Community Engagement: canned food drive for local pantries.', points: 50, sample: true },
  { id: 'c-local', title: 'CATA Local Championships', kind: 'competition', start: d('2027-02-20T08:30:00'), end: d('2027-02-20T14:00:00'), location: 'CATA', desc: 'Chapter-level qualifying round. Competition attire required.', points: 60, sample: true },

  // ---- National (official 2026-27 dates) ----
  { id: 'n-scholar', title: 'Scholarships Open', kind: 'national', start: d('2027-01-04T09:00:00'), allDay: true, desc: 'Member scholarships open at scholarships.skillsusa.org. Each has its own deadline.', url: 'https://scholarships.skillsusa.org' },
  { id: 'n-week', title: 'SkillsUSA Week', kind: 'national', start: d('2027-02-01T00:00:00'), end: d('2027-02-05T23:59:00'), allDay: true, desc: 'National celebration during CTE Month. Plan spirit days, social posts and advocacy.' },
  { id: 'n-hlm', title: 'Honorary Life & Outstanding Educator Nominations Due', kind: 'deadline', start: d('2027-02-14T23:59:00'), allDay: true },
  { id: 'n-member', title: 'National Membership Deadline', kind: 'deadline', start: d('2027-03-01T23:59:00'), allDay: true, desc: 'Must be a paid member to compete, serve as a voting delegate, or run for office.', url: 'https://register.skillsusa.org' },
  { id: 'n-apprentice', title: 'National Apprenticeship Week', kind: 'national', start: d('2027-04-25T00:00:00'), end: d('2027-05-01T23:59:00'), allDay: true },
  { id: 'n-signing', title: 'SkillsUSA National Signing Day', kind: 'national', start: d('2027-05-05T00:00:00'), allDay: true, desc: 'Celebrate seniors committing to skilled careers.' },
  { id: 'n-submit', title: 'NLSC Online Submissions & Resumes Due', kind: 'deadline', start: d('2027-06-03T23:59:00'), allDay: true },
  { id: 'n-pdt', title: 'Professional Development Test Deadline', kind: 'deadline', start: d('2027-06-17T17:00:00'), desc: 'Online PDT must be complete by 5 p.m. ET for national competitors.' },
  { id: 'n-nlsc', title: 'National Leadership & Skills Conference', kind: 'national', start: d('2027-06-21T00:00:00'), end: d('2027-06-25T23:59:00'), allDay: true, location: 'Georgia World Congress Center, Atlanta', desc: 'State gold medalists compete for national titles. 6,000+ contestants.', url: 'https://nlsc.skillsusa.org' },

  // ---- NC State (TBA) ----
  { id: 's-region', title: 'NC Regional Championships', kind: 'state', start: d('2027-02-27T00:00:00'), allDay: true, tba: true, desc: 'Dates set by SkillsUSA North Carolina — confirm with the advisor.' },
  { id: 's-slc', title: 'NC State Leadership & Skills Conference', kind: 'state', start: d('2027-04-15T00:00:00'), allDay: true, tba: true, desc: 'State conference — gold medalists advance to NLSC. Dates TBA.' },
];
