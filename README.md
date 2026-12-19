# CATA SkillsUSA

The chapter app for **Central Academy of Technology and Arts SkillsUSA** (Monroe, NC). It is a native iOS and Android app built with Expo and React Native.

> Unofficial chapter app. It is not affiliated with or endorsed by SkillsUSA Inc.

## Features
- **QR meeting check-in.** Officers show a rotating QR code that changes every 30 seconds, so screenshots expire. Members scan it, or type the 6-character code.
- **Level UP points and leaderboard.** Members earn points for check-ins, RSVPs, studying and contest prep. There are 8 levels, from Apprentice to Legend. The name comes from the 2026-27 national theme.
- **Events.** The 2026-27 national calendar plus chapter events. Members can RSVP, set reminders, see live countdowns and share events.
- **Contest catalog.** 106 contests, with recommendations based on the member's CATA academy and a prep checklist for each contest.
- **PDT practice.** About 100 Professional Development Test questions in 5 decks. Includes daily streaks and a review of missed questions.
- **Creed and Pledge drill.** Words are hidden progressively for memorizing, using the official text.
- **Chapter HQ.** Announcements, the officer roster and the leaderboard.
- **Program of Work tracker.** Covers the 6 categories, with Chapter Excellence Program readiness.
- **Reference.** Attire classes A–I, plus the mission, emblem, colors and Framework.

## Run it
```bash
npm install
npx expo start          # scan the QR with Expo Go on your phone
npx expo start --web    # browser preview at http://localhost:8081
```

## Make it yours
Edit `src/data/cata.ts`. **Change `officerCode` before sharing the app with members.** Also check the academy names, the state association URL and the Instagram handle there.

These files hold the rest of the content:
- `src/data/calendar.ts`: events
- `src/data/contests.ts`: contests
- `src/data/quiz.ts`: PDT questions

Background research is in `docs/RESEARCH.md`.

## Design
The look is called "Blueprint Workshop." It uses:
- the official SkillsUSA red (PMS 485), blue (PMS 541) and gold (PMS 7555), on dark blueprint-navy surfaces
- drafting grids, hazard stripes and spec-sheet corner ticks
- the Barlow Condensed, Barlow and JetBrains Mono fonts

## Data and limits
For now, all data stays on each phone. A shared backend such as Supabase is needed for:
- members seeing each other's posts and check-ins
- a real roster on the leaderboard
- push notifications sent from officers
