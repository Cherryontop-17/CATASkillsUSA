/**
 * Official SkillsUSA reference content.
 * Text verified against official SkillsUSA handouts (2025-26 / 2026-27).
 */

export const Mission =
  'SkillsUSA is America’s proud champion of the skilled trades. Our mission is to empower students to become skilled professionals, career-ready leaders and responsible community members.';

export const Vision = 'To produce the most highly skilled workforce in the world.';

export const Motto = 'Preparing for Leadership in the World of Work.';

export const Theme = { year: '2026-27', name: 'SkillsUSA: Level UP' };

export const Pledge = [
  'Upon my honor, I pledge:',
  'To prepare myself by diligent study and ardent practice to become a worker whose services will be recognized as honorable by my employer and fellow workers.',
  'To base my expectations of reward upon the solid foundation of service.',
  'To honor and respect my vocation in such a way as to bring repute to myself.',
  'And further, to spare no effort in upholding the ideals of SkillsUSA.',
];

export const Creed: { title: string; body: string }[] = [
  {
    title: 'I believe in the dignity of work.',
    body: 'I hold that society has advanced to its present culture through the use of the worker’s hands and mind. I will maintain a feeling of humbleness for the knowledge and skills that I receive from professionals, and I will conduct myself with dignity in the work I do.',
  },
  {
    title: 'I believe in the American way of life.',
    body: 'I know our culture is the result of freedom of action and opportunities won by the founders of our American republic, and I will uphold their ideals.',
  },
  {
    title: 'I believe in education.',
    body: 'I will endeavor to make the best use of knowledge, skills and experience that I will learn in order that I may be a better worker in my chosen occupation and a better citizen in my community. To this end, I will continue my learning now and in the future.',
  },
  {
    title: 'I believe in fair play.',
    body: 'I will, through honesty and fair play, respect the rights of others. I will always conduct myself in the manner of the best professionals in my occupation and treat those with whom I work as I would like to be treated.',
  },
  {
    title: 'I believe satisfaction is achieved by good work.',
    body: 'I feel that compensation and personal satisfaction received for my work and services will be in proportion to my creative and productive ability.',
  },
  {
    title: 'I believe in high moral and spiritual standards.',
    body: 'I will endeavor to conduct myself in such a manner as to set an example for others by living a wholesome life and by fulfilling my responsibilities as a citizen of my community.',
  },
];

export const Emblem = [
  { part: 'Shield', meaning: 'Patriotism — belief in democracy, liberty and the American way of life', icon: 'shield' },
  { part: 'Gear', meaning: 'The industrial society — cooperation of workers, labor and management', icon: 'cog' },
  { part: 'Torch', meaning: 'Knowledge', icon: 'flame' },
  { part: 'Orbital circles', meaning: 'Technology — and the need for continuing education', icon: 'planet' },
  { part: 'Hands', meaning: 'The individual — pursuit of knowledge and skill, and the dignity of work', icon: 'hand-left' },
] as const;

export const BrandColors = [
  { name: 'Red & White', hex: '#DA291C', meaning: 'The individual states and chapters' },
  { name: 'Blue', hex: '#003C71', meaning: 'The common union of the states and of the chapters' },
  { name: 'Gold', hex: '#D29F13', meaning: 'The individual — the most important element of the organization' },
];

export type FrameworkComponent = 'Personal Skills' | 'Workplace Skills' | 'Technical Skills Grounded in Academics';

export const Framework: { component: FrameworkComponent; short: string; color: string; elements: string[] }[] = [
  {
    component: 'Personal Skills',
    short: 'Personal',
    color: '#DA291C',
    elements: ['Integrity', 'Work Ethic', 'Professionalism', 'Responsibility', 'Adaptability/Flexibility', 'Self-Motivation'],
  },
  {
    component: 'Workplace Skills',
    short: 'Workplace',
    color: '#1D63B0',
    elements: [
      'Communication',
      'Decision Making',
      'Teamwork',
      'Multicultural Sensitivity & Awareness',
      'Planning, Organizing & Management',
      'Leadership',
    ],
  },
  {
    component: 'Technical Skills Grounded in Academics',
    short: 'Technical',
    color: '#C98F00',
    elements: [
      'Computer & Technology Literacy',
      'Job-Specific Skills',
      'Safety & Health',
      'Service Orientation',
      'Professional Development',
    ],
  },
];

export const AllElements = Framework.flatMap((f) => f.elements);

/** Current (6-category) Program of Work model. */
export const PowCategories = [
  { id: 'advocacy', name: 'Advocacy & Marketing', icon: 'megaphone', blurb: 'Tell CATA’s SkillsUSA story — social media, SkillsUSA Week, CTE Month.' },
  { id: 'community', name: 'Community Engagement', icon: 'people', blurb: 'Service projects and partnerships across Union County.' },
  { id: 'finance', name: 'Financial Management', icon: 'cash', blurb: 'Budgets, fundraisers and paying for conferences.' },
  { id: 'leadership', name: 'Leadership Development', icon: 'ribbon', blurb: 'Officer training, Elevate, meetings run with parliamentary procedure.' },
  { id: 'partners', name: 'Partner & Alumni Engagement', icon: 'business', blurb: 'Industry partners, judges, alumni and sponsors.' },
  { id: 'workplace', name: 'Workplace Experiences', icon: 'hammer', blurb: 'Job shadows, mock interviews, career fairs, local championships.' },
] as const;

export type PowCategoryId = (typeof PowCategories)[number]['id'];

export const PowSteps = ['Plan', 'Implement', 'Evaluate', 'Celebrate'] as const;

export const CepLevels = [
  {
    level: 1,
    name: 'Quality Chapter',
    reward: 'Certificate, state recognition & digital badge',
    reqs: ['Paid chapter membership', 'Members complete Framework self-assessment', 'Program of Work with activities for each component'],
  },
  {
    level: 2,
    name: 'Chapter of Distinction',
    reward: 'Bronze / Silver / Gold — advisor pin; Gold earns a banner',
    reqs: ['Complete Level 1', 'Meet at least 7 Chapter of Distinction indicators', 'Register for the state conference'],
  },
  {
    level: 3,
    name: 'Models of Excellence',
    reward: 'Top 24 chapters nationally — plaque, banner, NLSC recognition, $2,000 travel grant',
    reqs: ['Gold Chapter of Distinction', 'National application & interview'],
  },
];

export const OfficerRoles = [
  {
    role: 'President',
    icon: 'star',
    duties: ['Presides over meetings using parliamentary procedure', 'Sets agendas with the secretary', 'Represents the chapter to school & industry'],
  },
  {
    role: 'Vice President',
    icon: 'star-half',
    duties: ['Presides when the president is absent', 'Coordinates Program of Work committees', 'Supports officer team goals'],
  },
  {
    role: 'Secretary',
    icon: 'document-text',
    duties: ['Keeps minutes and records', 'Prepares the agenda with the president', 'Handles chapter correspondence'],
  },
  {
    role: 'Treasurer',
    icon: 'wallet',
    duties: ['Tracks dues and chapter funds', 'Reports the budget at meetings', 'Leads fundraising with the finance committee'],
  },
  {
    role: 'Reporter',
    icon: 'newspaper',
    duties: ['Runs chapter social media & announcements', 'Writes news releases', 'Leads Advocacy & Marketing'],
  },
  {
    role: 'Parliamentarian',
    icon: 'hammer',
    duties: ['Advises on Robert’s Rules of Order', 'Keeps meetings orderly', 'Trains members on procedure'],
  },
  {
    role: 'Historian',
    icon: 'images',
    duties: ['Captures photos & records of chapter activities', 'Builds the chapter scrapbook / CEP evidence', 'Preserves chapter history'],
  },
] as const;

export const AttireClasses = [
  { cls: 'A', name: 'SkillsUSA Official Attire', items: ['Official red blazer or red jacket', 'White collared dress shirt with plain black or SkillsUSA tie (or white collarless shirt / turtleneck)', 'Black dress slacks or knee-length black skirt', 'Black dress shoes (black socks if worn)'] },
  { cls: 'B', name: 'Healthcare', items: ['Official blue scrubs', 'White socks', 'White or black leather enclosed shoes'] },
  { cls: 'C', name: 'Khaki', items: ['Official khaki short-sleeve work shirt', 'Khaki pants', 'Leather work shoes'] },
  { cls: 'D', name: 'Blue', items: ['Official light-blue work shirt', 'Navy pants', 'Safety-toe work shoes'] },
  { cls: 'E', name: 'Business Casual', items: ['Official white polo', 'Black slacks or skirt', 'Black closed-toe shoes'] },
  { cls: 'F', name: 'Cosmetology / Barbering / Esthetics', items: ['Official white dress shirt or polo', 'Black slacks'] },
  { cls: 'G', name: 'Culinary', items: ['White chef jacket', 'Black or checkered pants', 'Non-slip shoes', 'Apron & hair restraint'] },
  { cls: 'H', name: 'Restaurant Service', items: ['Long-sleeve white shirt', 'Black tie', 'Official bistro apron'] },
  { cls: 'I', name: 'Welding', items: ['100% cotton khaki long-sleeve shirt', '100% cotton khaki pants'] },
] as const;

export type AttireClass = (typeof AttireClasses)[number]['cls'];

export const Links = {
  pathful: 'https://pathful.skillsusa.org',
  register: 'https://register.skillsusa.org',
  scholarships: 'https://scholarships.skillsusa.org',
  scores: 'https://scores.skillsusa.org',
  updates: 'https://updates.skillsusa.org',
  store: 'https://www.skillsusastore.org',
  national: 'https://www.skillsusa.org',
  nlsc: 'https://nlsc.skillsusa.org',
  brand: 'https://brand.skillsusa.org',
};
