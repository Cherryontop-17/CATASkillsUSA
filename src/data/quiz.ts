/**
 * Professional Development Test (PDT)–style practice bank.
 * Most questions are generated from the verified reference content in ./skillsusa
 * so the bank stays accurate when that content is updated.
 */
import { CepLevels, Creed, Emblem, Framework, Mission, Motto, OfficerRoles, Pledge, PowCategories, Theme, BrandColors } from './skillsusa';

export type Question = { id: string; deck: DeckId; q: string; choices: string[]; answer: number; why?: string };

export type DeckId = 'basics' | 'framework' | 'creed' | 'chapter' | 'championships';

export const Decks: { id: DeckId; name: string; icon: string; blurb: string }[] = [
  { id: 'basics', name: 'SkillsUSA Basics', icon: 'flag', blurb: 'Mission, motto, emblem, colors & history' },
  { id: 'framework', name: 'The Framework', icon: 'git-network', blurb: '3 components · 17 Essential Elements' },
  { id: 'creed', name: 'Creed & Pledge', icon: 'book', blurb: 'Know every line cold' },
  { id: 'chapter', name: 'Chapter & Officers', icon: 'people', blurb: 'Program of Work, CEP, officer roles' },
  { id: 'championships', name: 'Championships', icon: 'trophy', blurb: 'Rules, dates and contest logistics' },
];

// Deterministic shuffle helpers ------------------------------------------------
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
export function shuffle<T>(arr: T[], seed = Date.now()): T[] {
  const r = seeded(seed % 233280);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mc(id: string, deck: DeckId, q: string, correct: string, wrong: string[], why?: string, seed = 7): Question {
  const choices = shuffle([correct, ...wrong.slice(0, 3)], id.length * 31 + seed);
  return { id, deck, q, choices, answer: choices.indexOf(correct), why };
}

const q: Question[] = [];

// ---- Basics -------------------------------------------------------------------
q.push(
  mc('b-motto', 'basics', 'What is the SkillsUSA motto?', Motto, [
    'Learning to Do, Doing to Learn, Earning to Live, Living to Serve.',
    'Leadership, Service, Excellence.',
    'Building Tomorrow’s Workforce Today.',
  ]),
  mc('b-mission', 'basics', 'Complete the mission: “…to empower students to become skilled professionals, career-ready leaders and ___.”', 'responsible community members', [
    'lifelong learners',
    'industry-certified technicians',
    'national champions',
  ], Mission),
  mc('b-founded', 'basics', 'SkillsUSA was founded in 1965 under what original name?', 'VICA — Vocational Industrial Clubs of America', [
    'TSA — Technology Student Association',
    'FTA — Future Tradesmen of America',
    'NTSA — National Trade Student Association',
  ]),
  mc('b-year', 'basics', 'In what year was SkillsUSA founded?', '1965', ['1952', '1971', '1999']),
  mc('b-renamed', 'basics', 'In what year did the organization become simply “SkillsUSA”?', '2004', ['1999', '1965', '2010']),
  mc('b-divisions', 'basics', 'Which is NOT a SkillsUSA division?', 'Elementary School', ['Middle School', 'High School', 'College/Postsecondary']),
  mc('b-theme', 'basics', `What is the ${Theme.year} national theme?`, Theme.name, ['SkillsUSA: Built Different', 'SkillsUSA: Spark the Future', 'SkillsUSA: Champions at Work']),
  mc('b-nlsc-city', 'basics', 'Where is the National Leadership & Skills Conference held?', 'Atlanta, Georgia', ['Louisville, Kentucky', 'Kansas City, Missouri', 'Washington, D.C.']),
  mc('b-week', 'basics', 'SkillsUSA Week takes place during which national observance?', 'CTE Month (February)', ['National Apprenticeship Week (April)', 'Manufacturing Day (October)', 'Teacher Appreciation Week (May)']),
);

Emblem.forEach((e, i) => {
  const others = Emblem.filter((x) => x.part !== e.part).map((x) => x.meaning.split(' —')[0]);
  q.push(mc(`b-emblem-${i}`, 'basics', `On the SkillsUSA emblem, what ${e.part.endsWith('s') ? 'do' : 'does'} the ${e.part.toLowerCase()} represent?`, e.meaning.split(' —')[0], shuffle(others, i + 3), e.meaning));
});

BrandColors.forEach((c, i) => {
  const others = BrandColors.filter((x) => x.name !== c.name).map((x) => x.meaning);
  q.push(mc(`b-color-${i}`, 'basics', `What does ${c.name.toLowerCase()} represent in the SkillsUSA colors?`, c.meaning, [...others, 'The skilled trades of America']));
});

// ---- Framework ----------------------------------------------------------------
q.push(
  mc('f-components', 'framework', 'What are the three components of the SkillsUSA Framework?', 'Personal, Workplace, and Technical Skills Grounded in Academics', [
    'Leadership, Service, and Technical Skills',
    'Personal, Professional, and Career Skills',
    'Academic, Workplace, and Community Skills',
  ]),
  mc('f-count', 'framework', 'How many Essential Elements are in the SkillsUSA Framework?', '17', ['12', '15', '21']),
);
Framework.forEach((comp, ci) => {
  comp.elements.forEach((el, ei) => {
    const wrong = Framework.filter((f) => f.component !== comp.component).map((f) => f.component);
    q.push(mc(`f-${ci}-${ei}`, 'framework', `“${el}” is an Essential Element of which Framework component?`, comp.component, [...wrong, 'Leadership Skills']));
  });
});

// ---- Creed & Pledge --------------------------------------------------------------
Creed.forEach((c, i) => {
  const wrong = Creed.filter((_, j) => j !== i).map((x) => x.title);
  const words = c.body.split(' ');
  const snippet = words.slice(0, 9).join(' ') + '…';
  q.push(mc(`c-creed-${i}`, 'creed', `Which creed belief begins: “${snippet}”`, c.title, shuffle(wrong, i)));
});
q.push(
  mc('c-order1', 'creed', 'What is the FIRST belief of the SkillsUSA Creed?', Creed[0].title, [Creed[2].title, Creed[3].title, Creed[5].title]),
  mc('c-order6', 'creed', 'What is the LAST belief of the SkillsUSA Creed?', Creed[5].title, [Creed[0].title, Creed[4].title, Creed[1].title]),
  mc('c-pledge-open', 'creed', 'The SkillsUSA Pledge opens with…', Pledge[0], ['I solemnly swear:', 'As a member of SkillsUSA, I promise:', 'On my word, I commit:']),
  mc('c-pledge-1', 'creed', 'Pledge: “To prepare myself by diligent study and ___ to become a worker whose services will be recognized as honorable…”', 'ardent practice', ['hard work', 'constant effort', 'skilled training']),
  mc('c-pledge-2', 'creed', 'Pledge: “To base my expectations of reward upon the solid foundation of ___.”', 'service', ['skill', 'hard work', 'leadership']),
  mc('c-pledge-3', 'creed', 'Pledge: “To honor and respect my vocation in such a way as to bring ___ to myself.”', 'repute', ['honor', 'success', 'pride']),
  mc('c-fair', 'creed', 'Creed — fair play: “I will, through honesty and fair play, respect the ___ of others.”', 'rights', ['work', 'opinions', 'property']),
  mc('c-edu', 'creed', 'Creed — education: “…a better worker in my chosen occupation and a better ___ in my community.”', 'citizen', ['leader', 'neighbor', 'member']),
);

// ---- Chapter & Officers ----------------------------------------------------------
q.push(
  mc('o-count', 'chapter', 'How many standard SkillsUSA chapter officer positions are there?', '7', ['5', '6', '9']),
  mc('o-presides', 'chapter', 'Who presides over a chapter meeting when the president is absent?', 'Vice President', ['Secretary', 'Parliamentarian', 'Advisor']),
  mc('o-minutes', 'chapter', 'Which officer keeps the minutes?', 'Secretary', ['Reporter', 'Historian', 'Treasurer']),
  mc('o-robert', 'chapter', 'Which officer advises the chapter on Robert’s Rules of Order?', 'Parliamentarian', ['President', 'Secretary', 'Vice President']),
  mc('o-history', 'chapter', 'Which officer preserves the chapter’s records and photos of activities?', 'Historian', ['Reporter', 'Secretary', 'Treasurer']),
  mc('o-media', 'chapter', 'Which officer typically handles chapter news and social media?', 'Reporter', ['Historian', 'President', 'Parliamentarian']),
  mc('o-ceremony', 'chapter', 'How many members compete in Opening & Closing Ceremonies?', '7 — one per chapter office', ['5', '3', '6']),
  mc('p-count', 'chapter', 'How many categories are in the current Program of Work model?', '6', ['4', '7', '8']),
  mc('p-steps', 'chapter', 'What are the four steps of every Program of Work activity?', 'Plan, Implement, Evaluate, Celebrate', [
    'Plan, Do, Check, Act',
    'Propose, Vote, Execute, Report',
    'Plan, Fund, Execute, Review',
  ]),
  mc('p-smart', 'chapter', 'Program of Work goals should be written as what kind of goals?', 'SMART goals', ['STAR goals', 'CLEAR goals', 'OKRs']),
  mc('cep-1', 'chapter', 'What is Level 1 of the Chapter Excellence Program?', CepLevels[0].name, [CepLevels[1].name, CepLevels[2].name, 'Chapter of Merit']),
  mc('cep-3', 'chapter', 'CEP Level 3, “Models of Excellence,” recognizes how many chapters nationally?', 'The top 24', ['The top 10', 'The top 50', 'One per state']),
);
PowCategories.forEach((p, i) => {
  q.push(
    mc(`p-cat-${i}`, 'chapter', `Which Program of Work category fits: “${p.blurb}”`, p.name, shuffle(PowCategories.filter((x) => x.id !== p.id).map((x) => x.name), i + 11)),
  );
});
OfficerRoles.forEach((o, i) => {
  q.push(
    mc(`o-duty-${i}`, 'chapter', `Which officer: “${o.duties[0]}”?`, o.role, shuffle(OfficerRoles.filter((x) => x.role !== o.role).map((x) => x.role), i + 5)),
  );
});

// ---- Championships ----------------------------------------------------------------
q.push(
  mc('ch-member', 'championships', 'What is the national membership deadline to be eligible to compete?', 'March 1', ['January 15', 'February 1', 'April 1']),
  mc('ch-advance', 'championships', 'Who advances from a state conference to nationals?', 'State gold medalists', ['The top three in each contest', 'Anyone who registers', 'Chapter-selected delegates']),
  mc('ch-one', 'championships', 'How many contests may a student compete in at the national level?', 'One', ['Two', 'Three', 'Unlimited']),
  mc('ch-judged', 'championships', 'SkillsUSA contestants are judged against…', 'Industry criteria, not against each other', ['Each other only', 'Their state average', 'Last year’s champion']),
  mc('ch-resume', 'championships', 'Which item is required in nearly every SkillsUSA contest?', 'A resume', ['A portfolio website', 'A letter of recommendation', 'A video introduction']),
  mc('ch-pdt', 'championships', 'What does “PDT” stand for?', 'Professional Development Test', ['Personal Data Transcript', 'Performance Demonstration Task', 'Program Development Track']),
  mc('ch-spc', 'championships', 'What does a Skill Point Certificate recognize?', 'Meeting an industry-set cut score, regardless of medal', ['Placing first at state', 'Perfect attendance', 'Completing the PDT']),
  mc('ch-standard', 'championships', 'Where do members access contest Technical Standards?', 'SkillsUSA Pathful (members-only)', ['The SkillsUSA YouTube channel', 'Any public PDF site', 'The NLSC app']),
  mc('ch-classA', 'championships', 'Official Class A attire includes which jacket?', 'The official red blazer or red jacket', ['A navy suit jacket', 'A black windbreaker', 'Any business blazer']),
  mc('ch-scores', 'championships', 'Where are national scorecards posted?', 'scores.skillsusa.org', ['The NLSC app only', 'Mailed to the school', 'They are never released']),
  mc('ch-delegate', 'championships', 'Should a contestant also serve as a voting delegate at NLSC?', 'No — competitors should not also be delegates', ['Yes, it is required', 'Only if they medal', 'Only in team contests']),
);

export const QuestionBank = q;
export const questionsFor = (deck: DeckId | 'mixed') => (deck === 'mixed' ? q : q.filter((x) => x.deck === deck));
