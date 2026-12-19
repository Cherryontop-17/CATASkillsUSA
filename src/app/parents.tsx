import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, T } from '@/components/ui';
import { CATA } from '@/data/cata';
import { Contests } from '@/data/contests';
import { Photos } from '@/data/photos';
import { Links, Mission } from '@/data/skillsusa';
import { useLayout } from '@/lib/layout';
import { seasonStops } from '@/lib/season';
import { useApp } from '@/store/useApp';
import { isDark, Site } from '@/theme/tokens';

const RED = '#DA291C';
const GOLD = '#F0B82D';
const NAVY = '#0B2545';
const INK = Site.ink;
const DIM = Site.dim;
const POSTER = 'BarlowCondensed_800ExtraBold';

const WHAT = [
  { icon: 'school', color: RED, title: 'A national student organization', body: 'SkillsUSA is a partnership of students, teachers and industry for students in career and technical education.' },
  { icon: 'trophy', color: NAVY, title: `${Contests.length}+ competitions`, body: 'Students compete in hands-on career contests, from nursing and robotics to web design and public speaking, judged by industry professionals.' },
  { icon: 'people', color: '#A97A00', title: 'Leadership & employability', body: 'Members practice the skills employers ask for: communication, teamwork, professionalism, and leading a team.' },
];

const HELP = [
  ['Ask about their contest', 'Every competitor picks an event. Ask what it is and what the judges look for.'],
  ['Be a practice audience', 'Many contests include a presentation or interview. A run-through at home helps a lot.'],
  ['Watch the deadlines', 'National membership is due March 1. Conference permission forms come from the advisor.'],
  ['Get attire sorted early', 'Contests require official or professional attire. Plan ahead, especially before State.'],
];

const FAQ = [
  ['Does my student need experience to join?', 'No. Members choose a contest that fits their interests, and Competition Sergeants help them prepare.'],
  ['When are meetings?', `Every ${CATA.meeting.day}, ${CATA.meeting.time}, in the ${CATA.meeting.place}. Every other meeting includes a progress check for competitors.`],
  ['What does it cost?', 'Membership dues are required to compete. Conference registration, travel and attire can add costs. The chapter advisor confirms exact amounts each year.'],
  ['Who supervises conference trips?', 'Conferences are school-sponsored trips. The chapter advisor shares permission forms, schedules and chaperone details before each one.'],
  ['Can family members help?', 'Yes. SkillsUSA relies on volunteers and industry judges. Ask the advisor about judging or helping at the local championships.'],
  ['How do I see what’s coming up?', 'The Events page lists every meeting, deadline and conference, and the Countdown page tracks the next competition.'],
];

export default function Parents() {
  const insets = useSafeAreaInsets();
  const { wide } = useLayout();
  const events = useApp((s) => s.events);
  const stops = useMemo(() => seasonStops(events), [events]);
  const [open, setOpen] = useState<number | null>(0);
  const px = wide ? 40 : 20;

  return (
    <View style={{ flex: 1, backgroundColor: Site.page }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 60 }}>
        {/* hero */}
        <View style={{ minHeight: wide ? 560 : 520, backgroundColor: NAVY, overflow: 'hidden' }}>
          <Image source={Photos.team.src} style={StyleSheet.absoluteFill} contentFit="cover" loading="eager" />
          <LinearGradient
            colors={['rgba(6,20,40,0.95)', 'rgba(6,20,40,0.78)', 'rgba(6,20,40,0.3)']}
            start={{ x: 0, y: 0 }}
            end={wide ? { x: 1, y: 0 } : { x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.wrap, { paddingHorizontal: px, paddingTop: insets.top + 18, paddingBottom: 56 }]}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.back} accessibilityRole="button" accessibilityLabel="Back">
              <Icon name="arrow-back" size={18} color="#fff" />
              <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14, color: '#fff' }}>Back</T>
            </Pressable>
            <T style={styles.kicker}>For parents & guests</T>
            <T style={{ fontFamily: POSTER, fontSize: wide ? 96 : 56, lineHeight: wide ? 90 : 54, color: '#fff', textTransform: 'uppercase', marginTop: 10, maxWidth: 760 }}>
              What your student is <T style={{ fontFamily: POSTER, fontSize: wide ? 96 : 56, color: GOLD }}>part of.</T>
            </T>
            <T style={{ fontFamily: 'Barlow_500Medium', fontSize: wide ? 20 : 17, lineHeight: wide ? 30 : 26, color: '#DCE6F3', marginTop: 18, maxWidth: 600 }}>
              Everything a family needs to know about {CATA.short}’s SkillsUSA chapter: what it is, when it meets, what the season looks like, and how to help.
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 28 }}>
              {[
                ['time', `${CATA.meeting.day}s ${CATA.meeting.time}`],
                ['location', CATA.meeting.place],
                ['flag', 'Nationals: Atlanta, June'],
              ].map(([icon, l]) => (
                <View key={l} style={styles.fact}>
                  <Icon name={icon} size={16} color={GOLD} />
                  <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 14, color: '#fff' }}>{l}</T>
                </View>
              ))}
            </View>
          </View>
        </View>
        <View style={{ height: 6, backgroundColor: RED }} />

        <View style={[styles.wrap, { paddingHorizontal: px }]}>
          {/* what it is */}
          <Head kicker="SkillsUSA in 60 seconds" title="Real skills. Real competition." />
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16 }}>
            {WHAT.map((w) => (
              <View key={w.title} style={[styles.card, { flex: wide ? 1 : undefined }]}>
                <View style={[styles.iconBox, { backgroundColor: w.color }]}>
                  <Icon name={w.icon} size={22} color="#fff" />
                </View>
                <T style={styles.cardTitle}>{w.title}</T>
                <T style={styles.body}>{w.body}</T>
              </View>
            ))}
          </View>
          <View style={[styles.quote, { borderLeftColor: GOLD }]}>
            <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 12, letterSpacing: 1.8, color: Site.accent }}>THE SKILLSUSA MISSION</T>
            <T style={{ fontFamily: 'Barlow_600SemiBold', fontSize: wide ? 21 : 18, lineHeight: wide ? 31 : 27, color: INK, marginTop: 6 }}>{Mission}</T>
          </View>

          {/* the season */}
          <Head kicker="The season" title="Where the year goes." sub="Competitors qualify step by step. Dates marked estimated are confirmed by the advisor once the state releases them." />
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 0 : 12 }}>
            {stops.map((s, i) => (
              <Pressable key={s.key} onPress={() => router.push(`/countdown?to=${s.key}`)} style={[styles.stop, wide && { flex: 1, borderLeftWidth: i ? 0 : 1 }]}>
                <T style={{ fontFamily: POSTER, fontSize: 44, lineHeight: 44, color: i === 3 ? '#A97A00' : RED }}>0{i + 1}</T>
                <T style={[styles.cardTitle, { marginTop: 8 }]}>{s.label}</T>
                <T style={[styles.body, { marginTop: 4 }]}>
                  {s.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  {s.tba ? ' (estimated)' : ''}
                </T>
                <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 13.5, color: Site.accent, marginTop: 10 }}>Countdown →</T>
              </Pressable>
            ))}
          </View>

          {/* costs + help */}
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginTop: 72 }}>
            <View style={[styles.card, { flex: 1 }]}>
              <T style={styles.kickerDark}>Costs to plan for</T>
              {[
                ['Membership dues', 'Required to compete. Due by March 1.'],
                ['Conference registration & travel', 'For Regionals, State and Nationals. Varies by trip.'],
                ['Competition attire', 'Official SkillsUSA attire or professional dress, depending on the contest.'],
              ].map(([t, b]) => (
                <View key={t} style={styles.row}>
                  <Icon name="ellipse" size={10} color={RED} style={{ marginTop: 7 }} />
                  <View style={{ flex: 1 }}>
                    <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 16.5, color: INK }}>{t}</T>
                    <T style={styles.body}>{b}</T>
                  </View>
                </View>
              ))}
              <T style={[styles.body, { marginTop: 12, fontFamily: 'Barlow_600SemiBold' }]}>Exact amounts come from the chapter advisor each year.</T>
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
                <Pressable onPress={() => router.push('/attire')}>
                  <T style={styles.link}>Attire guide →</T>
                </Pressable>
                <Pressable onPress={() => WebBrowser.openBrowserAsync(Links.store)}>
                  <T style={styles.link}>SkillsUSA Store →</T>
                </Pressable>
              </View>
            </View>
            <View style={[styles.card, { flex: 1, backgroundColor: isDark ? '#0E2747' : NAVY, borderColor: 'transparent' }]}>
              <T style={[styles.kickerDark, { color: GOLD }]}>How you can help</T>
              {HELP.map(([t, b], i) => (
                <View key={t} style={styles.row}>
                  <T style={{ fontFamily: POSTER, fontSize: 30, lineHeight: 30, color: GOLD, width: 36 }}>{i + 1}</T>
                  <View style={{ flex: 1 }}>
                    <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 16.5, color: '#fff' }}>{t}</T>
                    <T style={[styles.body, { color: '#C9D7EA' }]}>{b}</T>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* FAQ */}
          <Head kicker="Questions" title="Parent FAQ." />
          <View style={{ borderTopWidth: 1, borderTopColor: Site.line }}>
            {FAQ.map(([q, a], i) => (
              <Pressable key={q} onPress={() => setOpen(open === i ? null : i)} style={styles.faq} accessibilityRole="button" accessibilityState={{ expanded: open === i }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <T style={{ flex: 1, fontFamily: 'Barlow_700Bold', fontSize: wide ? 19 : 17, color: INK }}>{q}</T>
                  <Icon name={open === i ? 'remove' : 'add'} size={22} color={RED} />
                </View>
                {open === i && <T style={[styles.body, { marginTop: 8, maxWidth: 760 }]}>{a}</T>}
              </Pressable>
            ))}
          </View>

          {/* guests */}
          <View style={[styles.cta, { flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start' }]}>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: POSTER, fontSize: wide ? 52 : 38, lineHeight: wide ? 52 : 40, color: '#fff', textTransform: 'uppercase' }}>Visiting? Come see us.</T>
              <T style={{ fontFamily: 'Barlow_500Medium', fontSize: 17, lineHeight: 26, color: '#FFE3DF', marginTop: 8 }}>
                Students, families and guests are welcome at any {CATA.meeting.day} meeting, {CATA.meeting.time} in the {CATA.meeting.place}. Advisor contact details are coming soon.
              </T>
            </View>
            <Pressable onPress={() => router.push('/events')} style={styles.ctaBtn}>
              <T style={{ fontFamily: 'Barlow_700Bold', fontSize: 16, color: RED }}>See the calendar →</T>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Head({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  const { wide } = useLayout();
  return (
    <View style={{ marginTop: 72, marginBottom: 24 }}>
      <T style={styles.kickerDark}>{kicker}</T>
      <T style={{ fontFamily: POSTER, fontSize: wide ? 60 : 42, lineHeight: wide ? 60 : 44, color: INK, textTransform: 'uppercase', marginTop: 6 }}>{title}</T>
      {sub && <T style={[styles.body, { marginTop: 8, maxWidth: 680, fontSize: 17 }]}>{sub}</T>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 1180, alignSelf: 'center' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', marginBottom: 40 },
  kicker: { fontFamily: 'Barlow_700Bold', fontSize: 13, letterSpacing: 2.4, color: GOLD, textTransform: 'uppercase' },
  kickerDark: { fontFamily: 'Barlow_700Bold', fontSize: 13, letterSpacing: 2.2, color: RED, textTransform: 'uppercase' },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  card: { padding: 24, borderRadius: 8, backgroundColor: Site.card, borderWidth: 1, borderColor: Site.line },
  iconBox: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  cardTitle: { fontFamily: 'Barlow_800ExtraBold', fontSize: 20, color: INK },
  body: { fontFamily: 'Barlow_400Regular', fontSize: 16, lineHeight: 24, color: DIM, marginTop: 6 },
  quote: { marginTop: 20, paddingVertical: 18, paddingHorizontal: 22, borderLeftWidth: 5, backgroundColor: Site.soft, borderRadius: 4 },
  stop: { padding: 24, borderWidth: 1, borderColor: Site.line, backgroundColor: Site.card },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  link: { fontFamily: 'Barlow_700Bold', fontSize: 15, color: Site.accent },
  faq: { paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: Site.line },
  cta: { marginTop: 72, padding: 32, borderRadius: 8, backgroundColor: RED, gap: 20 },
  ctaBtn: { backgroundColor: '#fff', paddingVertical: 15, paddingHorizontal: 24, borderRadius: 4 },
});
