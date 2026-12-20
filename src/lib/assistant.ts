import type { Href } from 'expo-router';

import { CATA, CompetitionAreas, nextMeeting, type AreaId } from '@/data/cata';
import { KindMeta, type ChapterEvent } from '@/data/calendar';
import { Contests, clusterById, type Contest } from '@/data/contests';
import { Decks } from '@/data/quiz';
import { AttireClasses, BrandColors, Emblem, Links, Mission, Motto, Theme, Vision } from '@/data/skillsusa';
import { inArea } from '@/lib/areas';
import { daysUntil, fmtEventWhen, fmtTime, upcoming } from '@/lib/dates';
import { Levels, PointValues } from '@/lib/levels';
import type { Role } from '@/store/useApp';

/**
 * The chapter helper's "brain": a friendly, fully offline guide that understands
 * everyday questions and points people to the exact screen they need.
 */

export type Action = { label: string; icon: string; route?: Href; url?: string };

export type Reply = {
  text: string;
  actions?: Action[];
  /** Follow-up suggestions shown as tappable chips. */
  chips?: string[];
};

export type Context = {
  onboarded: boolean;
  name: string;
  role: Role;
  contestId?: string;
  events: ChapterEvent[];
};

export const BOT_NAME = 'Cougar Guide';

const go = (label: string, icon: string, route: Href): Action => ({ label, icon, route });
const link = (label: string, icon: string, url: string): Action => ({ label, icon, url });

const HOME = go('Home', 'home', '/');
const EVENTS = go('Events calendar', 'calendar', '/events');
const COMPETE = go('Find a contest', 'trophy', '/prep');
const HUB = go('Member Hub', 'person-circle', '/hub');
const COUNTDOWN = go('Season countdown', 'timer', '/countdown');
const ATTIRE = go('Attire guide', 'shirt', '/attire');
const CREED = go('Creed drill', 'book', '/creed');
const QUIZ = go('PDT quick quiz', 'flash', '/quiz/mixed');
const ABOUT = go('Know SkillsUSA', 'flag', '/about');
const PARENTS = go('Parents & guests', 'people', '/parents');
const JOIN = go('Join the chapter', 'rocket', '/onboarding');
const SIGNIN = go('Sign in', 'log-in', '/onboarding?mode=signin' as Href);
const CHECKIN = go('Check in now', 'qr-code', '/checkin');
const CHAPTER = go('Chapter HQ', 'people', '/chapter');
const PROFILE = go('My profile', 'person', '/profile');
const POW = go('Program of Work', 'construct', '/pow');

export const DEFAULT_CHIPS = ['When is the next meeting?', 'Find my contest', 'What’s coming up?', 'How do I check in?', 'Study for the PDT'];

const MORE_CHIPS = ['What do I wear?', 'How do points work?', 'Tell me about SkillsUSA', 'Info for parents'];

// ---------------------------------------------------------------- helpers
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const has = (text: string, ...words: (string | RegExp)[]) =>
  words.some((w) => (typeof w === 'string' ? new RegExp(`\\b${w}\\b`).test(text) : w.test(text)));

const STOP = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'is', 'it', 'my', 'me', 'i', 'do', 'what', 'whats', 'how', 'can', 'you', 'about', 'tell',
  'find', 'contest', 'contests', 'event', 'events', 'show', 'want', 'like', 'please', 'pls', 'where', 'when', 'which', 'any', 'there', 'are', 'have', 'with',
]);

/** Score contests by word overlap with the question; returns the best few. */
export function searchContests(text: string, max = 3): Contest[] {
  const words = norm(text)
    .split(' ')
    .filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return [];
  const scored = Contests.map((c) => {
    const name = norm(c.name);
    const nameWords = name.split(' ');
    const desc = norm(c.desc);
    let score = 0;
    for (const w of words) {
      if (nameWords.includes(w)) score += 3;
      else if (nameWords.some((n) => n.length > 3 && (n.startsWith(w) || w.startsWith(n)))) score += 1.5;
      else if (desc.includes(w)) score += 1;
      if (c.tags?.includes(w)) score += 2;
    }
    if (name === norm(text)) score += 10;
    return { c, score };
  })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, max).map((x) => x.c);
}

const contestAction = (c: Contest) => go(c.name, 'trophy', `/contest/${c.id}` as Href);
const eventAction = (e: ChapterEvent) => go(e.title, KindMeta[e.kind].icon, `/event/${e.id}` as Href);

const first = (ctx: Context) => (ctx.onboarded && ctx.name ? ctx.name.split(' ')[0] : '');
const hey = (ctx: Context) => (first(ctx) ? `, ${first(ctx)}` : '');

const pick = <T,>(arr: T[], seed: string) => arr[seed.length % arr.length];

// ---------------------------------------------------------------- the brain
export function welcome(ctx: Context): Reply {
  const hour = new Date().getHours();
  const time = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return {
    text: `${time}${hey(ctx)}! 👋 I’m ${BOT_NAME}, your friendly helper for the ${CATA.short} SkillsUSA app.\n\nAsk me anything, like when we meet, which contest fits you, or what’s coming up, and I’ll take you straight there. How can I help you today?`,
    chips: DEFAULT_CHIPS,
  };
}

export function ask(raw: string, ctx: Context): Reply {
  const t = norm(raw);
  if (!t) return { text: 'I’m all ears! 😊 What would you like to find?', chips: DEFAULT_CHIPS };
  const short = t.split(' ').length <= 4;

  // ---- small talk -------------------------------------------------------
  if (has(t, 'thank', 'thanks', 'thx', 'ty', 'tysm', 'appreciate', 'cheers')) {
    return {
      text: pick(
        [
          `You’re welcome${hey(ctx)}! 😊 Happy to help anytime. Is there anything else you’d like to find?`,
          `You’re so welcome! 🐾 That’s what I’m here for. Anything else I can help with?`,
          `Anytime${hey(ctx)}! You’re welcome. Let me know if you need anything else!`,
        ],
        t,
      ),
      chips: DEFAULT_CHIPS,
    };
  }
  if (has(t, 'bye', 'goodbye', 'see you', 'later', 'cya', 'gtg', 'good night', 'goodnight')) {
    return { text: `Bye${hey(ctx)}! 👋 Go get ’em, Cougar. I’ll be right here whenever you need me.`, chips: ['Hello!'] };
  }
  if (has(t, 'how are you', 'hows it going', 'how r u', 'how are u', 'whats up', 'sup', 'wyd')) {
    return { text: `I’m doing great, thanks for asking${hey(ctx)}! 😄 Even better now that you’re here. How can I help you today?`, chips: DEFAULT_CHIPS };
  }
  if (has(t, 'hi', 'hello', 'hey', 'hiya', 'yo', 'howdy', 'good morning', 'good afternoon', 'good evening', 'hola', 'greetings') || (short && has(t, 'morning', 'evening', 'afternoon'))) {
    return {
      text: pick([`Hello${hey(ctx)}! 👋 So glad you’re here. How can I help you today?`, `Hey there${hey(ctx)}! 😊 Welcome! What can I help you find?`, `Hi${hey(ctx)}! 🐾 How can I help you today?`], t),
      chips: DEFAULT_CHIPS,
    };
  }
  if (has(t, 'who are you', 'what are you', 'your name', 'are you a bot', 'are you real', 'are you human', 'are you ai', 'are you an ai')) {
    return {
      text: `I’m ${BOT_NAME}, the built-in helper for the ${CATA.short} SkillsUSA app! 🐾 I know every page and can take you to any of them in one tap. I’m not a person, but I’m always happy to help.`,
      chips: DEFAULT_CHIPS,
    };
  }
  if (short && has(t, 'love', 'awesome', 'great', 'cool', 'nice', 'perfect', 'amazing', 'wow', 'ok', 'okay', 'got it', 'sounds good', 'yay')) {
    return { text: `Yay, glad to hear it! 🎉 Anything else I can help you find?`, chips: DEFAULT_CHIPS };
  }
  if (short && has(t, 'sorry', 'oops', 'my bad')) {
    return { text: `No worries at all! 😊 What can I help you with?`, chips: DEFAULT_CHIPS };
  }
  if (has(t, 'help', 'what can you do', 'options', 'menu', 'lost', 'confused', 'where am i', 'navigate', 'everything', 'all pages', 'site map', 'sitemap')) {
    return {
      text: `Of course! Here’s everything in the app. Tap anything to jump right to it, or just ask me in your own words. 😊`,
      actions: [HOME, COMPETE, EVENTS, COUNTDOWN, ctx.onboarded ? HUB : JOIN, QUIZ, CREED, ATTIRE, ABOUT, PARENTS],
      chips: MORE_CHIPS,
    };
  }

  // ---- meetings & progress checks --------------------------------------
  if (has(t, 'progress check', 'progress checks', 'sergeant', 'sergeants')) {
    const next = upcoming(ctx.events).find((e) => e.title.includes('Progress'));
    return {
      text: `Great question! A progress check is when your team’s two Competition Sergeants look at your contest work and help you plan the next two weeks. They happen ${CATA.progressChecks.toLowerCase()} during the ${CATA.meeting.day} meeting (${CATA.meeting.time}, ${CATA.meeting.place}).${next ? `\n\nThe next one is ${fmtEventWhen(next)}. Bring your work!` : ''}`,
      actions: [...(next ? [eventAction(next)] : []), EVENTS],
      chips: ['Find my contest', 'Who are the officers?'],
    };
  }
  if (has(t, 'meeting', 'meetings', 'meet', 'library', 'friday', 'fridays', /\bwhen do (we|you|they)\b/)) {
    const m = nextMeeting();
    const d = daysUntil(m.start.toISOString());
    const when = d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`;
    return {
      text: `We meet every ${CATA.meeting.day}, ${CATA.meeting.time}, in the ${CATA.meeting.place}. 📚 Everyone’s welcome, no sign-up needed!\n\nThe next meeting is ${when} (${m.start.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} at ${fmtTime(m.start)}).`,
      actions: [EVENTS, ...(ctx.onboarded ? [CHECKIN] : [])],
      chips: ['What is a progress check?', 'What’s coming up?'],
    };
  }

  // ---- season / countdown ------------------------------------------------
  if (has(t, 'countdown', 'regionals', 'regional', 'state conference', 'nationals', 'national conference', 'nlsc', 'atlanta', 'road to', 'season', 'how long until', 'how many days', 'days until', 'days left')) {
    const stops = ctx.events.filter((e) => ['c-local', 's-region', 's-slc', 'n-nlsc'].includes(e.id));
    const next = upcoming(stops)[0];
    return {
      text: `The season has four stops: CATA Local Championships → NC Regionals → NC State Conference → Nationals in Atlanta. 🏆${next ? `\n\nNext up: ${next.title}, ${fmtEventWhen(next)}${next.tba ? '' : ` (${daysUntil(next.start)} days away!)`}.` : ''} The countdown page has a live timer and a prep checklist.`,
      actions: [COUNTDOWN, ...(next ? [eventAction(next)] : []), EVENTS],
      chips: ['Find my contest', 'What do I wear?'],
    };
  }

  // ---- dues / deadlines --------------------------------------------------
  if (has(t, 'dues', 'membership', 'member fee', 'pay', 'cost', 'costs', 'price', 'how much', 'register', 'registration', 'deadline', 'deadlines', 'march')) {
    const dl = ctx.events.find((e) => e.id === 'n-member');
    return {
      text: `Here’s the scoop: you must be a paid SkillsUSA member to compete at Regionals, State or Nationals. The national membership deadline is March 1. 📅 The chapter advisor confirms this year’s amount and gets you registered, so just ask at a Friday meeting!`,
      actions: [...(dl ? [eventAction(dl)] : []), EVENTS, link('register.skillsusa.org', 'open-outline', Links.register)],
      chips: ['When is the next meeting?', 'How do I join?'],
    };
  }

  // ---- upcoming events ---------------------------------------------------
  if (has(t, 'calendar', 'upcoming', 'coming up', 'schedule', 'whats next', 'what next', 'next event', 'happening', 'this week', 'next week', 'this month', 'agenda', 'dates')) {
    const up = upcoming(ctx.events).slice(0, 3);
    return {
      text: up.length
        ? `Here’s what’s coming up next! 🗓️\n\n${up.map((e) => `• ${e.title} — ${fmtEventWhen(e)}`).join('\n')}\n\nTap one for details, or open the full calendar.`
        : `Nothing on the calendar just yet, but officers add events all the time. Check back soon!`,
      actions: [...up.map(eventAction), EVENTS],
      chips: ['When is the next meeting?', 'Season countdown'],
    };
  }

  // ---- check-in ----------------------------------------------------------
  if (has(t, 'check in', 'checkin', 'check-in', 'qr', 'scan', 'attendance', 'attend', 'code')) {
    if (!ctx.onboarded) {
      return { text: `Checking in is how you earn points at meetings and events! You’ll need a free member profile first, and it only takes a minute. 🚀`, actions: [JOIN, SIGNIN], chips: ['How do points work?'] };
    }
    const leader = ctx.role !== 'member';
    return {
      text: `Easy! Open Check in, then scan the QR code an officer is showing, or type the 6-digit code. Check-in opens 30 minutes before each meeting or event and earns you ${PointValues.checkin}+ points. ✅${leader ? `\n\nSince you’re an officer, you can also host check-in and show the QR code to members.` : ''}`,
      actions: [CHECKIN, ...(leader ? [go('Host check-in', 'qr-code', '/host')] : []), HUB],
      chips: ['How do points work?', 'When is the next meeting?'],
    };
  }

  // ---- points / levels / leaderboard -------------------------------------
  if (has(t, 'points', 'point', 'level', 'levels', 'level up', 'leaderboard', 'leaders', 'rank', 'ranking', 'streak', 'badge', 'badges', 'xp', 'score')) {
    return {
      text: `Level UP is our points game! 🎮 You earn points for checking in (${PointValues.checkin}), RSVPing (${PointValues.rsvp}), PDT quiz answers (${PointValues.quizCorrect} each), creed practice (${PointValues.creedSection}), prep steps (${PointValues.checklistItem}) and daily study streaks (${PointValues.dailyStreak}).\n\nLevels run from ${Levels[0].name} all the way to ${Levels[Levels.length - 1].name}. Your profile shows your level and badges, and Chapter HQ has the leaderboard.`,
      actions: ctx.onboarded ? [PROFILE, go('Leaderboard', 'podium', '/chapter'), QUIZ] : [JOIN, QUIZ],
      chips: ['Study for the PDT', 'How do I check in?'],
    };
  }

  // ---- announcements -----------------------------------------------------
  if (has(t, 'announcement', 'announcements', 'update', 'updates', 'news', 'posted', 'feed')) {
    return ctx.onboarded
      ? { text: `All chapter updates from the officers live in Chapter HQ, and the newest ones also show on your Member Hub. 📣`, actions: [CHAPTER, HUB], chips: ['What’s coming up?'] }
      : { text: `Chapter updates are posted in the Member Hub for members. Join the chapter to see them (it’s free and quick)! 📣`, actions: [JOIN, SIGNIN] };
  }

  // ---- officers ----------------------------------------------------------
  if (has(t, 'officer', 'officers', 'president', 'vice president', 'secretary', 'treasurer', 'reporter', 'who runs', 'leadership team', 'run for office', 'elections')) {
    const leaderTools = ctx.onboarded && ctx.role !== 'member';
    return {
      text: `Our officer team is the President, Vice President, Secretary and Reporter, plus two Competition Sergeants for each of the four teams (Medical, IT, Business & Art, Engineering). 🌟 You can see the roster on the home page and in Chapter HQ, and the officer roles are explained in Know SkillsUSA.${leaderTools ? `\n\nYour officer tools are on the Member Hub: host check-in, post an update, add an event and manage the Program of Work.` : ''}`,
      actions: [
        ...(ctx.onboarded ? [go('Officer roster', 'people', '/chapter')] : [HOME]),
        ABOUT,
        ...(leaderTools ? [go('Post an update', 'megaphone', '/officer/post'), go('New event', 'calendar', '/officer/event')] : []),
      ],
      chips: ['What is a progress check?'],
    };
  }

  // ---- program of work / CEP ----------------------------------------------
  if (has(t, 'program of work', 'pow', 'cep', 'chapter excellence', 'service project', 'community service', 'fundraiser', 'fundraising', 'volunteer')) {
    return {
      text: `The Program of Work is the chapter’s plan of activities across six areas: Advocacy & Marketing, Community Engagement, Financial Management, Leadership Development, Partner & Alumni Engagement and Workplace Experiences. Each one goes Plan → Implement → Evaluate → Celebrate, and together they earn Chapter Excellence Program recognition. 💪`,
      actions: ctx.onboarded ? [POW, EVENTS] : [ABOUT, EVENTS],
      chips: ['What’s coming up?', 'Tell me about SkillsUSA'],
    };
  }

  // ---- study / quiz / creed ---------------------------------------------
  if (has(t, 'creed', 'pledge', 'believe', 'memorize', 'recite')) {
    return {
      text: `The Creed drill helps you learn all six beliefs and the pledge, step by step: Read → Hint → Recall → Cold. You earn points as you level up each section. 📖 You’ve got this!`,
      actions: [CREED, QUIZ],
      chips: ['Study for the PDT', 'How do points work?'],
    };
  }
  if (has(t, 'pdt', 'quiz', 'study', 'practice', 'test', 'professional development', 'flashcards', 'questions', 'learn', 'train', 'training')) {
    return {
      text: `Let’s get studying! 📝 The Professional Development Test (PDT) is part of nearly every contest. The app has ${Decks.length} practice decks: ${Decks.map((d) => d.name).join(', ')}. The quick quiz mixes them all, and a round a day keeps your streak alive.`,
      actions: [QUIZ, ...Decks.slice(0, 3).map((d) => go(d.name, d.icon, `/quiz/${d.id}` as Href)), go('All study tools', 'school', '/prep')],
      chips: ['Creed drill', 'How do points work?'],
    };
  }

  // ---- attire ------------------------------------------------------------
  if (has(t, 'attire', 'wear', 'wearing', 'dress', 'dress code', 'uniform', 'blazer', 'jacket', 'clothes', 'clothing', 'outfit', 'scrubs', 'shoes')) {
    const a = AttireClasses[0];
    return {
      text: `Every contest has an official attire class. Most use Class A: ${a.items[0].toLowerCase()}, ${a.items[1].split(' (')[0].toLowerCase()}, ${a.items[2].toLowerCase()} and ${a.items[3].split(' (')[0].toLowerCase()}. 👔 Other contests use scrubs, work clothes or a chef jacket. The attire guide lists all ${AttireClasses.length} classes and which contests use them.`,
      actions: [ATTIRE, link('SkillsUSA store', 'cart', Links.store), COMPETE],
      chips: ['Find my contest', 'Season countdown'],
    };
  }

  // ---- parents -----------------------------------------------------------
  if (has(t, 'parent', 'parents', 'mom', 'dad', 'family', 'guardian', 'guest', 'guests', 'permission', 'chaperone', 'trip', 'trips')) {
    return {
      text: `We have a whole page for families! 💛 It explains what SkillsUSA is, when we meet, how the season works, costs, conference trips and how parents can help. Share it with anyone who’s curious.`,
      actions: [PARENTS, EVENTS, COUNTDOWN],
      chips: ['When is the next meeting?', 'Are there dues?'],
    };
  }

  // ---- about SkillsUSA ---------------------------------------------------
  if (has(t, 'motto')) return { text: `The SkillsUSA motto is: “${Motto}” 🔥`, actions: [ABOUT, CREED], chips: ['What is the mission?', 'What do the colors mean?'] };
  if (has(t, 'mission', 'vision')) return { text: `Here’s the mission: “${Mission}”\n\nAnd the vision: “${Vision}” ✨`, actions: [ABOUT], chips: ['What is the motto?', 'What is the emblem?'] };
  if (has(t, 'emblem', 'logo', 'shield', 'torch', 'gear')) {
    return { text: `The emblem has five parts:\n\n${Emblem.map((e) => `• ${e.part}: ${e.meaning}`).join('\n')}`, actions: [ABOUT, QUIZ], chips: ['What do the colors mean?'] };
  }
  if (has(t, 'colors', 'colour', 'colours', 'red', 'gold', 'blue')) {
    return { text: `The SkillsUSA colors each mean something:\n\n${BrandColors.map((c) => `• ${c.name}: ${c.meaning}`).join('\n')}`, actions: [ABOUT], chips: ['What is the emblem?'] };
  }
  if (has(t, 'theme')) return { text: `This year’s national theme (${Theme.year}) is “${Theme.name}”! 🚀 That’s also why our points system is called Level UP.`, actions: [ABOUT, ctx.onboarded ? HUB : JOIN] };
  if (has(t, 'skillsusa', 'skills usa', 'what is this', 'organization', 'history', 'framework', 'essential elements')) {
    return {
      text: `SkillsUSA is a national organization for career and technical education students, and ${CATA.chapterName} is our chapter at ${CATA.school} in ${CATA.city}. 🐾 Members compete in hands-on contests, build leadership skills and serve the community. The Know SkillsUSA page covers the mission, emblem, Framework, Program of Work and more.`,
      actions: [ABOUT, PARENTS, link('skillsusa.org', 'open-outline', Links.national)],
      chips: ['What is the motto?', 'Find my contest'],
    };
  }

  // ---- join / sign in / profile -------------------------------------------
  if (has(t, 'sign out', 'log out', 'logout', 'delete account', 'reset')) {
    return ctx.onboarded
      ? { text: `You can sign out or reset from the bottom of your profile page. Your chapter content stays on the device.`, actions: [PROFILE] }
      : { text: `You’re not signed in right now. Want to join or sign in?`, actions: [JOIN, SIGNIN] };
  }
  if (has(t, 'join', 'sign up', 'signup', 'sign in', 'signin', 'log in', 'login', 'account', 'onboard', 'become a member', 'how do i start', 'get started', 'new here', 'new member')) {
    return ctx.onboarded
      ? { text: `You’re already in${hey(ctx)}! 🎉 Your Member Hub has your level, next milestone, quick check-in and everything else.`, actions: [HUB, PROFILE] }
      : {
          text: `Welcome aboard! 🚀 Joining takes about a minute: tell us your name, grade and academy, and you’ll unlock check-ins, points, your contest checklist and chapter updates. Officers can enter the officer code on the last step.`,
          actions: [JOIN, SIGNIN, PARENTS],
          chips: ['When is the next meeting?'],
        };
  }
  if (has(t, 'profile', 'my account', 'my stats', 'my level', 'my badges', 'settings', 'change my', 'edit my', 'my contest')) {
    return ctx.onboarded
      ? { text: `Your profile has your level, points, badges, streak and contest, plus settings. 👤`, actions: [PROFILE, HUB], chips: ['How do points work?'] }
      : { text: `You’ll get a profile when you join the chapter. It’s free and quick!`, actions: [JOIN, SIGNIN] };
  }
  if (has(t, 'hub', 'dashboard', 'my hub', 'member hub')) {
    return ctx.onboarded
      ? { text: `Here’s your Member Hub! It has your level, the next milestone countdown, live check-in, updates and quick links to everything.`, actions: [HUB] }
      : { text: `The Member Hub is your personal dashboard once you join. Ready to jump in?`, actions: [JOIN, SIGNIN] };
  }

  // ---- links / resources --------------------------------------------------
  if (has(t, 'scholarship', 'scholarships')) {
    return { text: `SkillsUSA member scholarships open in January, and each has its own deadline. 🎓`, actions: [link('scholarships.skillsusa.org', 'school', Links.scholarships), EVENTS] };
  }
  if (has(t, 'pathful', 'technical standard', 'standards', 'rubric', 'rubrics', 'rules')) {
    return {
      text: `Official contest rules (the Technical Standards) live on SkillsUSA Pathful, which is members-only, so the app links to it rather than copying it. Each contest page in the app has the link.`,
      actions: [link('Open Pathful', 'open-outline', Links.pathful), COMPETE],
    };
  }
  if (has(t, 'store', 'buy', 'shop', 'merch')) return { text: `Official attire and gear come from the SkillsUSA store. 🛍️`, actions: [link('skillsusastore.org', 'cart', Links.store), ATTIRE] };
  if (has(t, 'website', 'links', 'resources', 'official site', 'national site')) {
    return {
      text: `Here are the official SkillsUSA links: 🔗`,
      actions: [
        link('SkillsUSA national', 'open-outline', Links.national),
        link('SkillsUSA North Carolina', 'open-outline', CATA.stateUrl),
        link('Nationals (NLSC)', 'open-outline', Links.nlsc),
        link('Scholarships', 'school', Links.scholarships),
        link('Store', 'cart', Links.store),
      ],
    };
  }
  if (has(t, 'contact', 'advisor', 'teacher', 'email', 'reach', 'talk to', 'question for', 'instagram', 'social')) {
    return {
      text: `${CATA.contactLabel}. 😊 The quickest way is to come to a ${CATA.meeting.day} meeting (${CATA.meeting.time}, ${CATA.meeting.place}).${CATA.instagram ? `\n\nWe’re also on Instagram!` : ''}`,
      actions: [EVENTS, ...(ctx.onboarded ? [CHAPTER] : []), ...(CATA.instagram ? [link('Instagram', 'logo-instagram', CATA.instagram)] : [])],
    };
  }
  if (has(t, 'home', 'homepage', 'main page', 'start over')) return { text: `Here you go, back to the home page! 🏠`, actions: [HOME], chips: DEFAULT_CHIPS };
  if (has(t, 'photo', 'photos', 'gallery', 'pictures')) return { text: `The photo gallery is on the home page, in the “On the floor” section. 📸`, actions: [HOME] };

  // ---- competition teams -------------------------------------------------
  const area = matchArea(t);
  if (area) {
    const list = Contests.filter((c) => inArea(c, area.id));
    const picks = searchContests(t, 3).filter((c) => inArea(c, area.id));
    const shown = picks.length ? picks : list.slice(0, 3);
    return {
      text: `The ${area.name} team covers ${area.blurb.toLowerCase()} That’s ${list.length} contests, each with two Competition Sergeants to help you prep. 💪 Here are a few to start with, or browse them all.`,
      actions: [...shown.map(contestAction), go(`All ${area.name} contests`, area.icon, '/prep')],
      chips: ['What do I wear?', 'What is a progress check?'],
    };
  }

  // ---- specific contests --------------------------------------------------
  const found = searchContests(t);
  if (found.length) {
    const c = found[0];
    const cluster = clusterById(c.cluster);
    const team = c.team === '1' ? 'an individual contest' : `a team contest (team of ${c.team})`;
    return {
      text:
        found.length === 1
          ? `Found it! 🎯 ${c.name} is ${team} in ${cluster.name}. ${c.desc}${c.attire ? ` Attire is Class ${c.attire}.` : ''}${c.presents ? ' It includes a judged presentation or interview.' : ''}`
          : `I found a few contests that match! 🎯 The closest is ${c.name}: ${c.desc} Tap any of them for the full rundown, team size and attire.`,
      actions: [...found.map(contestAction), COMPETE],
      chips: ['What do I wear?', 'Study for the PDT'],
    };
  }

  // ---- contests in general ------------------------------------------------
  if (has(t, 'compete', 'competition', 'competitions', 'championship', 'championships', 'which contest', 'what contest', 'pick a contest', 'choose', 'browse', 'recommend', 'suggest', 'good at', 'interested in', 'options for me', 'what should i do', 'contest', 'contests')) {
    return {
      text: `Let’s find your contest! 🏆 There are ${Contests.length} SkillsUSA contests, from nursing and robotics to web design and public speaking. On the Compete tab you can filter by your academy, search by interest and save favorites.${ctx.onboarded && !ctx.contestId ? ' Once you pick one, your Member Hub builds a prep checklist for it!' : ''}\n\nOr just tell me what you love doing, like “coding”, “photography” or “speaking”.`,
      actions: [COMPETE, ...CompetitionAreas.map((a) => go(a.name, a.icon, '/prep'))],
      chips: ['Coding contests', 'Photography contests', 'Public speaking', 'Nursing contests'],
    };
  }

  // ---- fallback -----------------------------------------------------------
  return {
    text: `Hmm, I’m not totally sure what you mean, but I’d love to help! 😊 Try asking about meetings, contests, events, check-in, studying or attire, or tap one of these to jump right in.`,
    actions: [HOME, COMPETE, EVENTS, ctx.onboarded ? HUB : JOIN, ABOUT],
    chips: DEFAULT_CHIPS,
  };
}

const AREA_WORDS: Record<AreaId, string[]> = {
  medical: ['medical', 'health', 'nursing', 'nurse', 'cpr', 'first aid', 'dental', 'medicine', 'healthcare'],
  it: ['it team', 'information technology', 'computer', 'computers', 'cyber', 'cybersecurity', 'networking', 'programming', 'coding', 'code', 'software', 'web', 'tech'],
  'business-art': ['business', 'art', 'arts', 'design', 'media', 'photography', 'photo', 'video', 'film', 'graphic', 'advertising', 'speaking', 'speech', 'interview', 'leadership'],
  engineering: ['engineering', 'engineer', 'robotics', 'robot', 'cad', 'welding', 'automotive', 'cars', 'mechatronics', 'manufacturing', 'construction', 'electrical', 'carpentry', 'trades'],
};

/** A question about a whole team/area ("what contests are in IT?") rather than one contest. */
function matchArea(t: string) {
  const wantsArea = has(t, 'team', 'teams', 'area', 'areas', 'cluster', 'category', 'contests', 'into', 'like', 'love', 'enjoy', 'good at');
  if (!wantsArea) return undefined;
  for (const a of CompetitionAreas) if (has(t, ...AREA_WORDS[a.id])) return a;
  return undefined;
}
