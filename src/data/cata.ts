import { isDark } from '@/theme/tokens';

/**
 * CATA chapter configuration — the one file officers edit to make the app theirs.
 * Anything marked VERIFY should be confirmed by the chapter advisor.
 */

export const CATA = {
  school: 'Central Academy of Technology and Arts',
  short: 'CATA',
  district: 'Union County Public Schools',
  city: 'Monroe, NC',
  mascot: 'Cougars',
  chapterName: 'CATA SkillsUSA',
  state: 'North Carolina',
  stateAssociation: 'SkillsUSA North Carolina',
  stateUrl: 'https://www.skillsusanc.org', // VERIFY
  // Role-based contact (never publish personal student emails)
  contactLabel: 'Message an officer in the app, or see the chapter advisor',
  instagram: '', // e.g. 'https://instagram.com/cata_skillsusa'
  /** Weekly chapter meeting. */
  meeting: { day: 'Friday', weekday: 5, start: '08:20', end: '08:50', time: '8:20–8:50 AM', place: 'CATA Library' },
  /** Competition sergeants run event progress checks every other Friday. */
  progressChecks: 'Every other Friday',
  /** Officer / advisor unlock code. CHANGE THIS before sharing the app with members. */
  officerCode: 'COUGARS',
} as const;

/**
 * CATA academies / programs, mapped to SkillsUSA contest clusters so the app can
 * recommend contests. VERIFY names with the CATA program list.
 */
export const Academies = [
  { id: 'transport', name: 'Transportation Systems', icon: 'car-sport', clusters: ['transportation'] },
  { id: 'infosys', name: 'Information Systems', icon: 'code-slash', clusters: ['media'], tags: ['it'] },
  { id: 'engineering', name: 'Engineering & Manufacturing', icon: 'construct', clusters: ['manufacturing', 'construction'] },
  { id: 'health', name: 'Health Sciences', icon: 'medkit', clusters: ['human', 'occupational'], tags: ['health'] },
  { id: 'media', name: 'Digital Media & Design', icon: 'color-palette', clusters: ['media'], tags: ['design'] },
  { id: 'arts', name: 'Visual & Performing Arts', icon: 'musical-notes', clusters: ['media', 'leadership'], tags: ['design'] },
  { id: 'other', name: 'Other / Undecided', icon: 'compass', clusters: ['leadership'] },
] as const;

export type AcademyId = (typeof Academies)[number]['id'];

export const Grades = ['9', '10', '11', '12'] as const;

/** Competition areas, each led by two Competition Sergeants. */
export const CompetitionAreas = [
  { id: 'medical', name: 'Medical', long: 'Health Science & Medical', icon: 'medkit', color: '#DA291C', clusters: ['human'], blurb: 'Nurse assisting, medical terminology, first aid & CPR, health knowledge bowl and more.' },
  { id: 'it', name: 'IT', long: 'Information Technology', icon: 'code-slash', color: isDark ? '#3B82D6' : '#003C71', clusters: ['media'], tags: ['it'], blurb: 'Programming, cybersecurity, networking, web design and IT services.' },
  { id: 'business-art', name: 'Business & Art', long: 'Business, Media & Art', icon: 'color-palette', color: '#C98F00', clusters: ['media', 'leadership', 'occupational'], tags: ['design'], blurb: 'Advertising design, photography, video production, job interview and leadership events.' },
  { id: 'engineering', name: 'Engineering', long: 'Engineering & Technology', icon: 'construct', color: isDark ? '#8CB8EB' : '#1D63B0', clusters: ['manufacturing', 'construction', 'transportation'], blurb: 'Engineering technology & design, robotics, mechatronics, CAD and the trades.' },
] as const;

export type AreaId = (typeof CompetitionAreas)[number]['id'];

/**
 * Officer team (2026–27). Fill in `name` as officers are announced — the website
 * and app update automatically.
 */
export const ChapterOfficers: { role: string; name: string; area?: AreaId }[] = [
  { role: 'President', name: '' },
  { role: 'Vice President', name: '' },
  { role: 'Secretary', name: '' },
  { role: 'Reporter', name: '' },
  { role: 'Medical Competition Sergeant', name: '', area: 'medical' },
  { role: 'Medical Competition Sergeant', name: '', area: 'medical' },
  { role: 'IT Competition Sergeant', name: '', area: 'it' },
  { role: 'IT Competition Sergeant', name: '', area: 'it' },
  { role: 'Business & Art Competition Sergeant', name: '', area: 'business-art' },
  { role: 'Business & Art Competition Sergeant', name: '', area: 'business-art' },
  { role: 'Engineering Competition Sergeant', name: '', area: 'engineering' },
  { role: 'Engineering Competition Sergeant', name: '', area: 'engineering' },
];

/** Next weekly meeting start/end (local time) on or after `from`. */
export function nextMeeting(from = new Date()) {
  const [sh, sm] = CATA.meeting.start.split(':').map(Number);
  const [eh, em] = CATA.meeting.end.split(':').map(Number);
  const d = new Date(from);
  for (let i = 0; i < 8; i++) {
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, sh, sm);
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, eh, em);
    if (start.getDay() === CATA.meeting.weekday && end.getTime() > from.getTime()) return { start, end };
  }
  return { start: d, end: d };
}

/** Progress checks fall on alternating Fridays, anchored to the first meeting of 2027. */
const CHECK_ANCHOR = new Date(2027, 0, 8);
export function isProgressCheck(day: Date) {
  const weeks = Math.round((new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime() - CHECK_ANCHOR.getTime()) / (7 * 86_400_000));
  return ((weeks % 2) + 2) % 2 === 0;
}
