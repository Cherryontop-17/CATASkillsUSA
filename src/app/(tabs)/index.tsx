import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/components/kit';
import { Glow, Marquee } from '@/components/site/art';
import { RoadToAtlanta } from '@/components/site/road';
import { RubricsNotice } from '@/components/site/rubrics';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { ContestTable, SeasonInsights } from '@/components/site/insights';
import { LogoMark } from '@/components/site/logo';
import { Icon, T } from '@/components/ui';
import { CATA, ChapterOfficers, CompetitionAreas, isProgressCheck, nextMeeting, type AreaId } from '@/data/cata';
import { KindMeta } from '@/data/calendar';
import { Contests } from '@/data/contests';
import { Gallery, PhotoCredits, Photos, type PhotoId } from '@/data/photos';
import { Links, Theme } from '@/data/skillsusa';
import { inArea } from '@/lib/areas';
import { fmtTime, monthShort, upcoming } from '@/lib/dates';
import { TOP_NAV, useLayout } from '@/lib/layout';
import { useApp } from '@/store/useApp';
import { isDark, MAX_WIDTH, Site } from '@/theme/tokens';

// ---------------------------------------------------------------- page palette (official SkillsUSA colors, full strength)
const INK = Site.ink;
const NAVY = Site.navy; // fills
const ACC = Site.accent; // blue text & borders
const RED = '#DA291C';
const GOLD = '#F0B82D';
const DIM = Site.dim;
const LINE = Site.line;
const SOFT = Site.soft;
const FAINT = Site.faint;

const F = {
  poster: 'BarlowCondensed_800ExtraBold',
  posterBold: 'BarlowCondensed_700Bold',
  head: 'Barlow_800ExtraBold',
  bold: 'Barlow_700Bold',
  semi: 'Barlow_600SemiBold',
  med: 'Barlow_500Medium',
  body: 'Barlow_400Regular',
};

const AREA_PHOTO: Record<AreaId, PhotoId> = { medical: 'stage', it: 'it', 'business-art': 'broadcast', engineering: 'wiring' };

export default function Home() {
  const insets = useSafeAreaInsets();
  const { wide, width } = useLayout();
  const onboarded = useApp((s) => s.onboarded);
  const first = useApp((s) => s.profile.name.split(' ')[0]);
  const events = useApp((s) => s.events);
  const officerNames = useApp((s) => s.officers);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const nextUp = useMemo(() => upcoming(events).slice(0, 5), [events]);
  const ticker = useMemo(() => Contests.filter((_, i) => i % 3 === 0).map((c) => c.name.toUpperCase()), []);
  const posterSize = wide ? Math.min(132, width * 0.088) : Math.min(84, width * 0.2);

  return (
    <View style={{ flex: 1, backgroundColor: Site.page }}>
      <ScrollView contentContainerStyle={{ paddingBottom: wide ? 0 : TAB_BAR_SPACE + insets.bottom }} showsVerticalScrollIndicator={false}>
        {/* ============================================================ HERO */}
        <View style={{ backgroundColor: Site.page, overflow: 'hidden' }}>
          {isDark && <Glow color={RED} size={900} opacity={0.22} style={{ right: -300, top: -260 }} />}
          {isDark && <Glow color="#1D63B0" size={900} opacity={0.28} style={{ left: -420, top: 200 }} />}
          <Wrap style={{ paddingTop: wide ? TOP_NAV + 56 : insets.top + 16, paddingBottom: wide ? 72 : 36 }}>
            {!wide && (
              <View style={styles.mobileBar}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <LogoMark size={34} />
                  <T style={{ fontFamily: F.poster, fontSize: 22, color: INK, letterSpacing: 0.3 }}>
                    CATA <T style={{ fontFamily: F.poster, fontSize: 22, color: RED }}>SKILLSUSA</T>
                  </T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <ThemeToggle size={38} />
                  <Pressable onPress={() => router.push(onboarded ? '/hub' : '/onboarding?mode=signin')} style={styles.mobileSignin}>
                    <T style={{ fontFamily: F.bold, fontSize: 14, color: '#fff' }}>{onboarded ? 'My Hub' : 'Sign in'}</T>
                  </Pressable>
                </View>
              </View>
            )}

            <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 56 : 32, alignItems: wide ? 'center' : 'stretch' }}>
              {/* copy */}
              <View style={{ flex: wide ? 1.05 : undefined }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                  <Stripes />
                  <T style={styles.kickerText}>
                    {CATA.state} · {CATA.short} Chapter · {Theme.year}
                  </T>
                </View>
                <T style={{ fontFamily: F.poster, fontSize: posterSize, lineHeight: posterSize * 0.9, color: INK, textTransform: 'uppercase', letterSpacing: -1 }}>Champions</T>
                <CyclingWord size={posterSize} maxWidth={wide ? width * 0.45 : width - 40} />
                <T style={{ fontFamily: F.med, fontSize: wide ? 20 : 17, lineHeight: wide ? 30 : 26, color: DIM, marginTop: 22, maxWidth: 560 }}>
                  {CATA.school}’s SkillsUSA chapter. Pick from {Contests.length}+ career contests, prep with your Competition Sergeants every other Friday, and take
                  your skills from the library to the national stage.
                </T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 30 }}>
                  <SolidButton
                    label={onboarded ? `Open your hub, ${first}` : 'Join the chapter'}
                    onPress={() => router.push(onboarded ? '/hub' : '/onboarding')}
                  />
                  <OutlineButton label="Find your contest" onPress={() => router.push('/prep')} />
                </View>
                <MeetingTicket />
              </View>

              {/* photo collage */}
              <View style={{ flex: wide ? 1 : undefined, height: wide ? 600 : Math.min(460, width * 1.05) }}>
                <View style={[styles.redBlock, wide ? { right: -40, top: 30, width: '62%', height: '78%' } : { right: -20, top: 18, width: '60%', height: '80%' }]} />
                <View style={[styles.photoMain, { left: 0, right: wide ? 30 : 16, top: 0, bottom: wide ? 110 : 80 }]}>
                  <HeroPhoto />
                </View>
                <View style={[styles.photoInset, wide ? { left: -24, bottom: 0, width: '52%', height: '40%' } : { left: 0, bottom: 0, width: '55%', height: '38%' }]}>
                  <Image source={Photos.it.src} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} loading="eager" />
                </View>
                <View style={[styles.statBadge, wide ? { right: 0, bottom: 30 } : { right: 0, bottom: 8 }]}>
                  <T style={{ fontFamily: F.poster, fontSize: wide ? 56 : 42, lineHeight: wide ? 56 : 42, color: GOLD }}>{Contests.length}+</T>
                  <T style={{ fontFamily: F.bold, fontSize: 13, color: '#fff', letterSpacing: 1, textTransform: 'uppercase' }}>Contests to{'\n'}compete in</T>
                </View>
              </View>
            </View>
          </Wrap>
        </View>

        {/* ============================================================ TICKER */}
        <View style={{ backgroundColor: isDark ? '#0B2545' : NAVY, paddingVertical: 16, borderTopWidth: isDark ? 1 : 0, borderTopColor: LINE }}>
          <Marquee items={ticker} speed={45} />
        </View>
        <View style={{ height: 6, backgroundColor: RED }} />

        {/* ============================================================ QUICK FACTS */}
        <Wrap style={{ paddingVertical: wide ? 56 : 36 }}>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 0 : 20 }}>
            {(
              [
                ['calendar', 'Every Friday', `${CATA.meeting.time} in the library`],
                ['checkmark-done', 'Progress checks', 'Every other Friday with your sergeants'],
                ['people', '4 competition teams', 'Medical · IT · Business & Art · Engineering'],
                ['flag', 'Road to Atlanta', 'Region → State → Nationals in June'],
              ] as const
            ).map(([icon, title, sub], i) => (
              <View key={title} style={[styles.fact, wide && i > 0 && { borderLeftWidth: 1, borderLeftColor: LINE, paddingLeft: 28 }]}>
                <View style={[styles.factIcon, { backgroundColor: [RED, NAVY, GOLD, NAVY][i] }]}>
                  <Icon name={icon} size={20} color={i === 2 ? '#0B1F3A' : '#fff'} />
                </View>
                <View style={{ flex: 1 }}>
                  <T style={{ fontFamily: F.head, fontSize: 18, color: INK }}>{title}</T>
                  <T style={{ fontFamily: F.med, fontSize: 14.5, color: DIM, marginTop: 2 }}>{sub}</T>
                </View>
              </View>
            ))}
          </View>
        </Wrap>

        {/* ============================================================ CONTEST FINDER */}
        <View style={{ backgroundColor: SOFT, borderTopWidth: 1, borderBottomWidth: 1, borderColor: LINE }}>
          <Wrap style={{ paddingVertical: wide ? 96 : 56 }}>
            <Heading kicker="Contest finder" title="Find your event." sub="Choose your competition team or search by what you love doing. Tap any contest for the full rundown, team size and what to wear." />
            <RubricsNotice />
            <ContestFinder />
          </Wrap>
        </View>

        {/* ============================================================ SEASON INSIGHTS */}
        <Wrap style={{ paddingVertical: wide ? 104 : 60 }}>
          <Heading kicker="Season at a glance" title="Know the season before it starts." sub="Live numbers from the chapter calendar and the national contest list, updated as officers add events." />
          <SeasonInsights />
        </Wrap>

        {/* ============================================================ HOW WE COMPETE */}
        <View style={{ backgroundColor: NAVY, overflow: 'hidden' }}>
          {isDark && <Glow color={GOLD} size={800} opacity={0.12} style={{ right: -260, top: -200 }} />}
          <Wrap style={{ paddingVertical: wide ? 104 : 60 }}>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 64 : 36, alignItems: wide ? 'center' : 'stretch' }}>
              <View style={{ flex: 1 }}>
                <Heading dark kicker="How CATA competes" title="Nobody preps alone." sub="Every competitor is paired with a Competition Sergeant for their area. Every other Friday, sergeants run progress checks so you show up to Regionals ready." />
                <View style={{ marginTop: 36, gap: 4 }}>
                  {(
                    [
                      ['Pick your event', 'Use the contest finder or ask your sergeant. Sign up before the national membership deadline on March 1.'],
                      ['Build a plan', 'Your Competition Sergeant helps you map out practice, materials and the technical standard.'],
                      ['Progress checks', 'Every other Friday at the meeting, show what you’ve done. Sergeants track it so nothing slips.'],
                      ['Compete', 'CATA → Regionals → State → the National Leadership & Skills Conference in Atlanta.'],
                    ] as const
                  ).map(([t, b], i) => (
                    <View key={t} style={styles.step}>
                      <T style={{ fontFamily: F.poster, fontSize: 54, lineHeight: 54, color: GOLD, width: 72 }}>{`0${i + 1}`}</T>
                      <View style={{ flex: 1, paddingTop: 4 }}>
                        <T style={{ fontFamily: F.head, fontSize: 21, color: '#fff' }}>{t}</T>
                        <T style={{ fontFamily: F.body, fontSize: 16, lineHeight: 24, color: '#C9D7EA', marginTop: 4 }}>{b}</T>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
              <View style={{ flex: wide ? 0.9 : undefined, height: wide ? 620 : 340 }}>
                <View style={[styles.goldBlock, { left: wide ? -24 : -12, bottom: wide ? -24 : -12 }]} />
                <View style={[StyleSheet.absoluteFill, { borderRadius: 4, overflow: 'hidden' }]}>
                  <Image source={Photos.broadcast.src} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} loading="eager" />
                </View>
                <View style={styles.photoTag}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: RED }} />
                  <T style={{ fontFamily: F.bold, fontSize: 13, color: '#0B1F3A' }}>Progress check · every other Friday</T>
                </View>
              </View>
            </View>
          </Wrap>
        </View>

        {/* ============================================================ ROAD TO ATLANTA */}
        <View style={{ backgroundColor: '#061428', overflow: 'hidden', borderTopWidth: 4, borderTopColor: RED }}>
          <Glow color={GOLD} size={700} opacity={0.1} style={{ right: -200, top: -260 }} />
          <Wrap style={{ paddingVertical: wide ? 96 : 56 }}>
            <Heading dark kicker="Road to Atlanta" title="Four stops. One destination." sub="The live route of the 2026–27 season, from our own championships to Nationals. The marker shows where the season is today. Tap a stop to see it." />
            <RoadToAtlanta />
          </Wrap>
        </View>

        {/* ============================================================ COMPETITION TEAMS */}
        <Wrap style={{ paddingTop: wide ? 104 : 60 }}>
          <Heading kicker="Every contest" title="One fast table." sub="Every SkillsUSA Championships contest, sortable and filterable. The tabs are real views: pick one." />
          <ContestTable />
        </Wrap>

        <Wrap style={{ paddingVertical: wide ? 104 : 60 }}>
          <Heading kicker="Competition teams" title="Four teams. One chapter." sub="Each team has two Competition Sergeants who run its progress checks and help members prepare." />
          <View style={[styles.grid, { marginTop: 40 }]}>
            {CompetitionAreas.map((a) => {
              const count = Contests.filter((c) => inArea(c, a.id)).length;
              const sergeants = ChapterOfficers.filter((o) => o.area === a.id);
              return (
                <Pressable
                  key={a.id}
                  onPress={() => router.push('/prep')}
                  style={({ hovered }: { hovered?: boolean }) => [styles.teamCard, { flexBasis: wide ? '23%' : '100%', minHeight: wide ? 470 : undefined }, hovered && { transform: [{ translateY: -4 }], borderColor: a.color }]}>
                  <View style={{ height: wide ? 190 : 170 }}>
                    <Image source={Photos[AREA_PHOTO[a.id]].src} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} loading="eager" />
                    <View style={[styles.teamLabel, { backgroundColor: a.color }]}>
                      <Icon name={a.icon} size={15} color={a.id === 'business-art' ? '#0B1F3A' : '#fff'} />
                      <T style={{ fontFamily: F.bold, fontSize: 12.5, letterSpacing: 1, color: a.id === 'business-art' ? '#0B1F3A' : '#fff', textTransform: 'uppercase' }}>{count} contests</T>
                    </View>
                  </View>
                  <View style={{ height: 5, backgroundColor: a.color }} />
                  <View style={{ padding: 20, flex: 1 }}>
                    <T style={{ fontFamily: F.poster, fontSize: 32, lineHeight: 34, color: INK, textTransform: 'uppercase' }}>{a.name}</T>
                    <T style={{ fontFamily: F.body, fontSize: 15, lineHeight: 22, color: DIM, marginTop: 6 }}>{a.blurb}</T>
                    <View style={{ marginTop: 'auto', paddingTop: 16, gap: 6 }}>
                      <T style={{ fontFamily: F.bold, fontSize: 11.5, letterSpacing: 1.2, color: a.id === 'business-art' ? '#8A6500' : a.color, textTransform: 'uppercase' }}>Competition Sergeants</T>
                      {sergeants.map((s, i) => (
                        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Icon name="person-circle" size={18} color={LINE} />
                          <T style={{ fontFamily: F.semi, fontSize: 14.5, color: s.name ? INK : FAINT }}>{s.name || 'To be announced'}</T>
                        </View>
                      ))}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Wrap>

        {/* ============================================================ CALENDAR */}
        <View style={{ backgroundColor: SOFT, borderTopWidth: 1, borderBottomWidth: 1, borderColor: LINE }}>
          <Wrap style={{ paddingVertical: wide ? 96 : 56 }}>
            <View style={{ flexDirection: wide ? 'row' : 'column', justifyContent: 'space-between', alignItems: wide ? 'flex-end' : 'flex-start', gap: 20 }}>
              <Heading kicker="Calendar" title="Coming up." />
              <OutlineButton label="Full calendar" onPress={() => router.push('/events')} />
            </View>
            <View style={{ marginTop: 32, backgroundColor: Site.card, borderRadius: 6, borderWidth: 1, borderColor: LINE, overflow: 'hidden' }}>
              {nextUp.map((e, i) => {
                const d = new Date(e.start);
                const meta = KindMeta[e.kind];
                const check = e.id.startsWith('m-') && isProgressCheck(d);
                return (
                  <Pressable
                    key={e.id}
                    onPress={() => router.push(`/event/${e.id}`)}
                    style={({ hovered }: { hovered?: boolean }) => [styles.eventRow, i > 0 && { borderTopWidth: 1, borderTopColor: LINE }, hovered && { backgroundColor: Site.rowHover }]}>
                    <View style={styles.eventDate}>
                      <T style={{ fontFamily: F.bold, fontSize: 12, letterSpacing: 1.5, color: RED }}>{monthShort(d).toUpperCase()}</T>
                      <T style={{ fontFamily: F.poster, fontSize: 40, lineHeight: 40, color: INK }}>{d.getDate()}</T>
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        <View style={[styles.kindTag, { backgroundColor: meta.color }]}>
                          <T style={styles.kindTagText}>{meta.label}</T>
                        </View>
                        {check && (
                          <View style={[styles.kindTag, { backgroundColor: GOLD }]}>
                            <T style={[styles.kindTagText, { color: INK }]}>Progress check</T>
                          </View>
                        )}
                      </View>
                      <T style={{ fontFamily: F.head, fontSize: wide ? 21 : 18, color: INK }} numberOfLines={2}>
                        {e.title}
                      </T>
                      <T style={{ fontFamily: F.med, fontSize: 14.5, color: DIM }}>
                        {e.allDay ? 'All day' : `${fmtTime(d)}${e.end ? `–${fmtTime(new Date(e.end))}` : ''}`}
                        {e.location ? ` · ${e.location}` : ''}
                        {e.tba ? ' · Date TBA' : ''}
                      </T>
                    </View>
                    <Icon name="chevron-forward" size={20} color="#8494AE" />
                  </Pressable>
                );
              })}
            </View>
          </Wrap>
        </View>

        {/* ============================================================ OFFICERS */}
        <Wrap style={{ paddingVertical: wide ? 104 : 60 }}>
          <Heading kicker="Leadership" title="The officer team." sub="Elected by members to run meetings, lead competition prep and represent CATA at conferences." />
          <T style={[styles.groupLabel, { marginTop: 36 }]}>Executive officers</T>
          <View style={styles.grid}>
            {ChapterOfficers.filter((o) => !o.area).map((o) => (
              <OfficerCard key={o.role} role={o.role} name={o.name || officerNames[o.role]} color={isDark ? '#1D63B0' : NAVY} wide={wide} />
            ))}
          </View>
          <T style={[styles.groupLabel, { marginTop: 28 }]}>Competition Sergeants</T>
          <View style={styles.grid}>
            {ChapterOfficers.filter((o) => o.area).map((o, i) => {
              const area = CompetitionAreas.find((a) => a.id === o.area)!;
              return <OfficerCard key={`${o.role}${i}`} role={`${area.name} Sergeant`} name={o.name} color={area.color} wide={wide} />;
            })}
          </View>
        </Wrap>

        {/* ============================================================ GALLERY */}
        <View style={{ backgroundColor: Site.band }}>
          <Wrap style={{ paddingVertical: wide ? 96 : 56 }}>
            <Heading dark kicker="Gallery" title="On the floor." sub="Competition days, conferences and the work in between. Tap a photo to view it full size." />
            <View style={[styles.gallery, { marginTop: 36 }]}>
              {Gallery.map((id, i) => {
                const big = i === 0 || i === 3;
                return (
                  <Pressable
                    key={id}
                    onPress={() => setLightbox(i)}
                    style={({ hovered }: { hovered?: boolean }) => [
                      styles.galleryItem,
                      { flexBasis: wide ? (big ? '48%' : '23%') : big ? '100%' : '47%', height: wide ? 300 : big ? 240 : 150 },
                      hovered && { opacity: 0.88 },
                    ]}>
                    <Image source={Photos[id].src} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} loading="eager" />
                  </Pressable>
                );
              })}
            </View>
          </Wrap>
        </View>

        {/* ============================================================ FAQ */}
        <Wrap style={{ paddingVertical: wide ? 104 : 60 }}>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 64 : 28 }}>
            <View style={{ flex: wide ? 0.8 : undefined }}>
              <Heading kicker="FAQ" title="Questions? Answered." sub="Still curious? Come to a Friday meeting in the library. No sign-up needed." />
            </View>
            <View style={{ flex: 1.2 }}>
              <Faq />
            </View>
          </View>
        </Wrap>

        {/* ============================================================ JOIN */}
        <View style={{ backgroundColor: RED }}>
          <Wrap style={{ paddingVertical: wide ? 88 : 56 }}>
            <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', gap: 28 }}>
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: F.poster, fontSize: wide ? 84 : 54, lineHeight: wide ? 80 : 52, color: '#fff', textTransform: 'uppercase' }}>
                  See you Friday.
                </T>
                <T style={{ fontFamily: F.med, fontSize: 18, lineHeight: 27, color: '#FFE5E1', marginTop: 12, maxWidth: 560 }}>
                  {CATA.meeting.time} · {CATA.meeting.place}. Create your member profile to check in, track your contest prep and climb the Level UP leaderboard.
                </T>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                <Pressable onPress={() => router.push(onboarded ? '/hub' : '/onboarding')} style={({ hovered }: { hovered?: boolean }) => [styles.whiteBtn, hovered && { transform: [{ translateY: -2 }] }]}>
                  <T style={{ fontFamily: F.bold, fontSize: 17, color: RED }}>{onboarded ? 'Open Member Hub' : 'Join the chapter'}</T>
                  <Icon name="arrow-forward" size={18} color={RED} />
                </Pressable>
                {!onboarded && (
                  <Pressable onPress={() => router.push('/onboarding?mode=signin')} style={styles.ghostWhite}>
                    <T style={{ fontFamily: F.bold, fontSize: 17, color: '#fff' }}>Sign in</T>
                  </Pressable>
                )}
              </View>
            </View>
          </Wrap>
        </View>

        {/* ============================================================ FOOTER */}
        <View style={{ backgroundColor: Site.footer }}>
          <Wrap style={{ paddingTop: 56, paddingBottom: 32 }}>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 36 }}>
              <View style={{ flex: 1.4, gap: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <LogoMark size={44} />
                  <T style={{ fontFamily: F.poster, fontSize: 28, color: '#fff' }}>
                    CATA <T style={{ fontFamily: F.poster, fontSize: 28, color: GOLD }}>SKILLSUSA</T>
                  </T>
                </View>
                <T style={{ fontFamily: F.body, fontSize: 15, lineHeight: 23, color: '#B8C7DC', maxWidth: 360 }}>
                  The SkillsUSA chapter of {CATA.school}, {CATA.district}, {CATA.city}.
                </T>
              </View>
              <FootCol
                title="Chapter"
                items={[
                  ['Find your contest', () => router.push('/prep')],
                  ['Calendar', () => router.push('/events')],
                  ['Member Hub', () => router.push('/hub')],
                  ['About SkillsUSA', () => router.push('/about')],
                ]}
              />
              <FootCol
                title="SkillsUSA"
                items={[
                  ['SkillsUSA national', () => WebBrowser.openBrowserAsync(Links.national)],
                  ['SkillsUSA North Carolina', () => WebBrowser.openBrowserAsync(CATA.stateUrl)],
                  ['Nationals (NLSC)', () => WebBrowser.openBrowserAsync(Links.nlsc)],
                  ['Scholarships', () => WebBrowser.openBrowserAsync(Links.scholarships)],
                ]}
              />
              <View style={{ flex: 1, gap: 10 }}>
                <T style={styles.footHead}>Meetings</T>
                <T style={styles.footText}>Every {CATA.meeting.day}</T>
                <T style={styles.footText}>{CATA.meeting.time}</T>
                <T style={styles.footText}>{CATA.meeting.place}</T>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 44, marginBottom: 20 }} />
            <T style={{ fontFamily: F.body, fontSize: 12.5, lineHeight: 19, color: '#8FA3C0' }}>
              © {new Date().getFullYear()} {CATA.chapterName}. SkillsUSA® and its marks belong to SkillsUSA Inc. {PhotoCredits}
            </T>
          </Wrap>
        </View>
      </ScrollView>

      <Lightbox index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    </View>
  );
}

// ================================================================ pieces

const HERO_WORDS = ['at work.', 'in medicine.', 'in IT.', 'in business.', 'in engineering.'];

/** Second hero line cycles through CATA's competition teams. */
function CyclingWord({ size, maxWidth }: { size: number; maxWidth: number }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(true);
  useEffect(() => {
    let swap: ReturnType<typeof setTimeout>;
    const t = setInterval(() => {
      setShown(false);
      swap = setTimeout(() => {
        setI((n) => (n + 1) % HERO_WORDS.length);
        setShown(true);
      }, 260);
    }, 2800);
    return () => {
      clearInterval(t);
      clearTimeout(swap);
    };
  }, []);
  const word = HERO_WORDS[i];
  const fit = Math.min(size, maxWidth / (word.length * 0.43)); // keep long words on one line
  return (
    <View style={{ height: size * 0.95, justifyContent: 'flex-end', overflow: 'hidden' }}>
      <T
        accessibilityLiveRegion="polite"
        style={{
          fontFamily: F.poster,
          fontSize: fit,
          lineHeight: fit * 0.95,
          color: RED,
          textTransform: 'uppercase',
          letterSpacing: -1,
          opacity: shown ? 1 : 0,
          transform: [{ translateY: shown ? 0 : size * 0.3 }],
          ...({ transitionProperty: 'opacity, transform', transitionDuration: '260ms' } as object),
        }}>
        {word}
      </T>
    </View>
  );
}

const HERO_PHOTOS: PhotoId[] = ['team', 'broadcast', 'stage', 'it'];

/** Hero photo that cross-fades through the gallery. */
function HeroPhoto() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % HERO_PHOTOS.length), 5200);
    return () => clearInterval(t);
  }, []);
  const p = Photos[HERO_PHOTOS[i]];
  return (
    <>
      <Image source={p.src} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={800} loading="eager" />
      <View style={styles.heroDots}>
        {HERO_PHOTOS.map((id, n) => (
          <Pressable key={id} onPress={() => setI(n)} hitSlop={6} style={[styles.heroDot, n === i && { width: 22, backgroundColor: '#fff' }]} />
        ))}
      </View>
    </>
  );
}

function Wrap({ children, style }: { children: ReactNode; style?: object }) {
  const { gutter } = useLayout();
  return <View style={[{ width: '100%', maxWidth: MAX_WIDTH + gutter * 2, alignSelf: 'center', paddingHorizontal: gutter }, style]}>{children}</View>;
}

/** Red / white / blue stripe mark. */
function Stripes({ light }: { light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      <View style={{ width: 14, height: 14, backgroundColor: RED, transform: [{ skewX: '-18deg' }] }} />
      <View style={{ width: 14, height: 14, backgroundColor: light ? '#fff' : ACC, transform: [{ skewX: '-18deg' }] }} />
      <View style={{ width: 14, height: 14, backgroundColor: GOLD, transform: [{ skewX: '-18deg' }] }} />
    </View>
  );
}

function Heading({ kicker, title, sub, dark }: { kicker: string; title: string; sub?: string; dark?: boolean }) {
  const { wide } = useLayout();
  return (
    <View style={{ maxWidth: 720 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Stripes light={dark} />
        <T style={[styles.kickerText, dark && { color: GOLD }]}>{kicker}</T>
      </View>
      <T style={{ fontFamily: F.poster, fontSize: wide ? 72 : 48, lineHeight: wide ? 70 : 48, color: dark ? '#fff' : INK, textTransform: 'uppercase', marginTop: 14, letterSpacing: -0.5 }}>{title}</T>
      {sub && <T style={{ fontFamily: F.body, fontSize: wide ? 19 : 16.5, lineHeight: wide ? 29 : 25, color: dark ? '#C9D7EA' : DIM, marginTop: 14 }}>{sub}</T>}
    </View>
  );
}

function SolidButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => [styles.solidBtn, hovered && { backgroundColor: '#B81F14' }, pressed && { transform: [{ scale: 0.98 }] }]}>
      <T style={{ fontFamily: F.bold, fontSize: 17, color: '#fff' }}>{label}</T>
      <Icon name="arrow-forward" size={18} color="#fff" />
    </Pressable>
  );
}

function OutlineButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ hovered }: { hovered?: boolean }) => [styles.outlineBtn, hovered && { backgroundColor: ACC }]}>
      {({ hovered }: { hovered?: boolean }) => <T style={{ fontFamily: F.bold, fontSize: 17, color: hovered ? Site.page : ACC }}>{label}</T>}
    </Pressable>
  );
}

/** Live "next meeting" ticket with a ticking countdown. */
function MeetingTicket() {
  const [now, setNow] = useState(() => Date.now());
  const events = useApp((s) => s.events);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  // Prefer the real calendar (skips school breaks); fall back to "next Friday".
  const cal = events.find((e) => e.id.startsWith('m-') && new Date(e.end ?? e.start).getTime() > now);
  const { start, end } = cal ? { start: new Date(cal.start), end: new Date(cal.end ?? cal.start) } : nextMeeting(new Date(now));
  const live = now >= start.getTime() && now < end.getTime();
  const diff = Math.max(0, start.getTime() - now);
  const dd = Math.floor(diff / 86_400_000);
  const hh = Math.floor((diff % 86_400_000) / 3_600_000);
  const mm = Math.floor((diff % 3_600_000) / 60_000);
  const ss = Math.floor((diff % 60_000) / 1000);
  const check = isProgressCheck(start);
  return (
    <View style={styles.ticket}>
      <View style={styles.ticketStub}>
        <T style={{ fontFamily: F.bold, fontSize: 11, letterSpacing: 1.5, color: GOLD }}>{start.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</T>
        <T style={{ fontFamily: F.poster, fontSize: 40, lineHeight: 40, color: '#fff' }}>{start.getDate()}</T>
        <T style={{ fontFamily: F.bold, fontSize: 11, letterSpacing: 1.5, color: '#C9D7EA' }}>{monthShort(start).toUpperCase()}</T>
      </View>
      <View style={{ flex: 1, padding: 16, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <T style={{ fontFamily: F.bold, fontSize: 11.5, letterSpacing: 1.4, color: RED }}>{live ? '● HAPPENING NOW' : 'NEXT MEETING'}</T>
          {check && (
            <View style={{ backgroundColor: GOLD, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 3 }}>
              <T style={{ fontFamily: F.bold, fontSize: 10.5, color: INK, letterSpacing: 0.6 }}>PROGRESS CHECK</T>
            </View>
          )}
        </View>
        <T style={{ fontFamily: F.head, fontSize: 18, color: INK }}>
          {CATA.meeting.time} · {CATA.meeting.place}
        </T>
        {!live && (
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 4 }}>
            {(
              [
                [dd, 'days'],
                [hh, 'hrs'],
                [mm, 'min'],
                [ss, 'sec'],
              ] as const
            ).map(([n, l]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
                <T style={{ fontFamily: F.poster, fontSize: 24, color: ACC }}>{String(n).padStart(2, '0')}</T>
                <T style={{ fontFamily: F.semi, fontSize: 12, color: DIM }}>{l}</T>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function ContestFinder() {
  const { wide } = useLayout();
  const [area, setArea] = useState<AreaId | 'all'>('all');
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return Contests.filter((c) => inArea(c, area) && (!s || c.name.toLowerCase().includes(s) || c.desc.toLowerCase().includes(s)));
  }, [area, q]);
  const chips: { id: AreaId | 'all'; label: string; color: string }[] = [{ id: 'all', label: 'All teams', color: INK }, ...CompetitionAreas.map((a) => ({ id: a.id, label: a.name, color: a.color }))];
  return (
    <View style={{ marginTop: 36 }}>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14, alignItems: wide ? 'center' : 'stretch' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, flex: 1 }}>
          {chips.map((c) => {
            const on = area === c.id;
            const onText = c.color === '#C98F00' ? '#0B1F3A' : c.id === 'all' ? Site.page : '#fff';
            return (
              <Pressable
                key={c.id}
                onPress={() => setArea(c.id)}
                style={({ hovered }: { hovered?: boolean }) => [styles.chip, { borderColor: c.color, backgroundColor: on ? c.color : Site.card }, hovered && !on && { backgroundColor: Site.rowHover }]}>
                <T style={{ fontFamily: F.bold, fontSize: 15, color: on ? onText : c.color === '#C98F00' ? '#8A6500' : c.color }}>{c.label}</T>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.search}>
          <Icon name="search" size={18} color={DIM} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search: welding, robotics, nursing…" placeholderTextColor="#8494AE" style={styles.searchInput} />
          {!!q && (
            <Pressable onPress={() => setQ('')} hitSlop={8}>
              <Icon name="close-circle" size={18} color="#8494AE" />
            </Pressable>
          )}
        </View>
      </View>
      <T style={{ fontFamily: F.semi, fontSize: 14.5, color: DIM, marginTop: 18 }}>
        {results.length} {results.length === 1 ? 'contest' : 'contests'}
        {area !== 'all' ? ` for ${CompetitionAreas.find((a) => a.id === area)?.long}` : ''}
      </T>
      <View style={[styles.grid, { marginTop: 14 }]}>
        {results.slice(0, wide ? 9 : 6).map((c) => {
          const team = CompetitionAreas.find((a) => inArea(c, a.id));
          return (
            <Pressable
              key={c.id}
              onPress={() => router.push(`/contest/${c.id}`)}
              style={({ hovered }: { hovered?: boolean }) => [styles.contest, { flexBasis: wide ? '31%' : '100%' }, hovered && { borderColor: ACC, transform: [{ translateY: -2 }] }]}>
              <View style={[styles.contestBar, { backgroundColor: team?.color ?? NAVY }]} />
              <View style={{ flex: 1, padding: 18, paddingLeft: 22 }}>
                <T style={{ fontFamily: F.bold, fontSize: 11.5, letterSpacing: 1.2, color: DIM, textTransform: 'uppercase' }}>{team?.name ?? 'Leadership'}</T>
                <T style={{ fontFamily: F.head, fontSize: 19, color: INK, marginTop: 4 }} numberOfLines={1}>
                  {c.name}
                </T>
                <T style={{ fontFamily: F.body, fontSize: 14.5, lineHeight: 21, color: DIM, marginTop: 4 }} numberOfLines={2}>
                  {c.desc}
                </T>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <MetaTag icon={c.team === '1' ? 'person' : 'people'} label={c.team === '1' ? 'Individual' : `Team of ${c.team}`} />
                  {c.presents && <MetaTag icon="mic" label="Presentation" />}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
      {results.length === 0 && <T style={{ fontFamily: F.semi, fontSize: 16, color: DIM, marginTop: 8 }}>No contests match that search. Try another word.</T>}
      {results.length > (wide ? 9 : 6) && (
        <View style={{ marginTop: 24, alignItems: 'flex-start' }}>
          <OutlineButton label={`See all ${results.length} contests`} onPress={() => router.push('/prep')} />
        </View>
      )}
    </View>
  );
}

function MetaTag({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={13} color={ACC} />
      <T style={{ fontFamily: F.semi, fontSize: 12.5, color: ACC }}>{label}</T>
    </View>
  );
}

function OfficerCard({ role, name, color, wide }: { role: string; name?: string; color: string; wide: boolean }) {
  const initials = name
    ? name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('')
    : '';
  const goldish = color === '#C98F00';
  return (
    <View style={[styles.officer, { flexBasis: wide ? '23%' : '47%' }]}>
      <View style={[styles.officerTop, { backgroundColor: color }]} />
      <View style={[styles.officerAvatar, { backgroundColor: color }]}>
        {initials ? (
          <T style={{ fontFamily: F.poster, fontSize: 26, color: goldish ? '#0B1F3A' : '#fff' }}>{initials}</T>
        ) : (
          <Icon name="person" size={28} color={goldish ? '#0B1F3A' : '#fff'} />
        )}
      </View>
      <T style={{ fontFamily: F.head, fontSize: 17, color: name ? INK : FAINT, marginTop: 12, textAlign: 'center' }}>{name || 'To be announced'}</T>
      <T style={{ fontFamily: F.semi, fontSize: 13.5, color: DIM, marginTop: 2, textAlign: 'center' }}>{role}</T>
    </View>
  );
}

const FAQS: [string, string][] = [
  ['Who can join?', `Any ${CATA.short} student in any academy. You don’t need experience, just show up to a Friday meeting.`],
  ['When and where do we meet?', `Every ${CATA.meeting.day}, ${CATA.meeting.time}, in the ${CATA.meeting.place.replace('CATA ', '').toLowerCase()}.`],
  ['What is a progress check?', 'Every other Friday, the Competition Sergeants for your team check in on your contest prep, look at your work and help you plan the next two weeks.'],
  ['Do I have to compete?', 'No. Members also lead service projects, run for office and build professional skills. But competing is the best part, so we recommend it.'],
  ['Are there dues?', 'Yes. To compete you must be a registered SkillsUSA member; the national deadline is March 1. Ask an officer or the advisor for this year’s amount.'],
  ['What do I wear to compete?', 'Most contests require official SkillsUSA attire (the red blazer or jacket, or the contest’s work clothes). Check the attire guide in the app.'],
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <View style={{ borderTopWidth: 2, borderTopColor: INK }}>
      {FAQS.map(([q, a], i) => {
        const on = open === i;
        return (
          <View key={q} style={{ borderBottomWidth: 1, borderBottomColor: LINE }}>
            <Pressable onPress={() => setOpen(on ? null : i)} style={styles.faqQ}>
              <T style={{ flex: 1, fontFamily: F.head, fontSize: 19, color: INK }}>{q}</T>
              <View style={[styles.faqIcon, on && { backgroundColor: RED, borderColor: RED }]}>
                <Icon name={on ? 'remove' : 'add'} size={18} color={on ? '#fff' : INK} />
              </View>
            </Pressable>
            {on && <T style={{ fontFamily: F.body, fontSize: 16.5, lineHeight: 26, color: DIM, paddingBottom: 22, paddingRight: 48 }}>{a}</T>}
          </View>
        );
      })}
    </View>
  );
}

function Lightbox({ index, onClose, onIndex }: { index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  if (index === null) return null;
  const id = Gallery[index];
  const p = Photos[id];
  const go = (d: number) => onIndex((index + d + Gallery.length) % Gallery.length);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View style={styles.lbBack}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={{ width: '100%', maxWidth: 1100, flex: 1, maxHeight: '80%', padding: 16 }} pointerEvents="box-none">
          <Image source={p.src} style={{ flex: 1 }} contentFit="contain" />
        </View>
        <View style={styles.lbBar}>
          <Pressable onPress={() => go(-1)} style={styles.lbBtn}>
            <Icon name="chevron-back" size={22} color="#fff" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi, fontSize: 15, color: '#fff', textAlign: 'center' }}>{p.caption}</T>
            <T style={{ fontFamily: F.body, fontSize: 12, color: '#8FA3C0', textAlign: 'center', marginTop: 2 }}>
              {index + 1} / {Gallery.length} · {p.credit}
            </T>
          </View>
          <Pressable onPress={() => go(1)} style={styles.lbBtn}>
            <Icon name="chevron-forward" size={22} color="#fff" />
          </Pressable>
        </View>
        <Pressable onPress={onClose} style={[styles.lbBtn, { position: 'absolute', top: 24, right: 24 }]}>
          <Icon name="close" size={22} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}

function FootCol({ title, items }: { title: string; items: [string, () => void][] }) {
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <T style={styles.footHead}>{title}</T>
      {items.map(([l, fn]) => (
        <Pressable key={l} onPress={fn}>
          {({ hovered }: { hovered?: boolean }) => <T style={[styles.footText, hovered && { color: '#fff', textDecorationLine: 'underline' }]}>{l}</T>}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  mobileBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  mobileSignin: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 4, backgroundColor: isDark ? RED : NAVY },
  kickerText: { fontFamily: F.bold, fontSize: 13, letterSpacing: 1.8, color: ACC, textTransform: 'uppercase' },

  solidBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: RED, paddingVertical: 16, paddingHorizontal: 26, borderRadius: 4 },
  outlineBtn: { borderWidth: 2, borderColor: ACC, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 4 },

  ticket: {
    flexDirection: 'row',
    marginTop: 32,
    maxWidth: 520,
    backgroundColor: Site.card,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 6,
    overflow: 'hidden',
    shadowColor: NAVY,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
  },
  ticketStub: { width: 84, backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRightWidth: 2, borderRightColor: RED, borderStyle: 'dashed' },

  redBlock: { position: 'absolute', backgroundColor: RED },
  heroDots: { position: 'absolute', left: 16, top: 16, flexDirection: 'row', gap: 6 },
  heroDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.55)' },
  goldBlock: { position: 'absolute', width: '70%', height: '60%', backgroundColor: GOLD },
  photoMain: { position: 'absolute', overflow: 'hidden', borderRadius: 4, backgroundColor: SOFT },
  photoInset: { position: 'absolute', overflow: 'hidden', borderRadius: 4, borderWidth: 8, borderColor: Site.page, backgroundColor: SOFT },
  statBadge: { position: 'absolute', backgroundColor: NAVY, paddingVertical: 16, paddingHorizontal: 20, borderRadius: 4 },
  photoTag: { position: 'absolute', left: 16, top: 16, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 4 },

  fact: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingRight: 16 },
  factIcon: { width: 44, height: 44, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  chip: { paddingVertical: 11, paddingHorizontal: 18, borderRadius: 4, borderWidth: 2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Site.card, borderWidth: 2, borderColor: LINE, borderRadius: 4, paddingHorizontal: 14, minWidth: 300 },
  searchInput: { flex: 1, fontFamily: F.med, fontSize: 16, color: INK, paddingVertical: 12, outlineStyle: 'none' } as object,
  contest: { flexGrow: 1, flexDirection: 'row', backgroundColor: Site.card, borderWidth: 1, borderColor: LINE, borderRadius: 6, overflow: 'hidden' },
  contestBar: { width: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Site.meta, paddingVertical: 4, paddingHorizontal: 9, borderRadius: 3 },

  step: { flexDirection: 'row', gap: 12, paddingVertical: 18, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.16)' },

  teamCard: { flexGrow: 1, backgroundColor: Site.card, borderWidth: 1, borderColor: LINE, borderRadius: 6, overflow: 'hidden' },
  teamLabel: { position: 'absolute', left: 14, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 3 },

  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingVertical: 18, paddingHorizontal: 22 },
  eventDate: { width: 64, alignItems: 'center' },
  kindTag: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 3 },
  kindTagText: { fontFamily: F.bold, fontSize: 11, letterSpacing: 0.8, color: '#fff', textTransform: 'uppercase' },

  groupLabel: { fontFamily: F.bold, fontSize: 13, letterSpacing: 1.6, color: DIM, textTransform: 'uppercase', marginBottom: 14 },
  officer: { flexGrow: 1, alignItems: 'center', backgroundColor: Site.card, borderWidth: 1, borderColor: LINE, borderRadius: 6, paddingBottom: 22, overflow: 'hidden' },
  officerTop: { alignSelf: 'stretch', height: 44 },
  officerAvatar: { width: 76, height: 76, borderRadius: 38, marginTop: -38, borderWidth: 4, borderColor: Site.card, alignItems: 'center', justifyContent: 'center' },

  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  galleryItem: { flexGrow: 1, borderRadius: 4, overflow: 'hidden', backgroundColor: '#13294A' },

  faqQ: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 22 },
  faqIcon: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: INK, alignItems: 'center', justifyContent: 'center' },

  whiteBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', paddingVertical: 16, paddingHorizontal: 28, borderRadius: 4 },
  ghostWhite: { borderWidth: 2, borderColor: '#fff', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 4 },

  footHead: { fontFamily: F.bold, fontSize: 13, letterSpacing: 1.5, color: GOLD, textTransform: 'uppercase', marginBottom: 4 },
  footText: { fontFamily: F.med, fontSize: 15, color: '#C9D7EA' },

  lbBack: { flex: 1, backgroundColor: 'rgba(4,14,30,0.94)', alignItems: 'center', justifyContent: 'center' },
  lbBar: { flexDirection: 'row', alignItems: 'center', gap: 16, width: '100%', maxWidth: 900, paddingHorizontal: 20, paddingBottom: 32 },
  lbBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
});
