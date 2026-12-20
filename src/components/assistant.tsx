import { router, usePathname } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, T } from '@/components/ui';
import { ask, BOT_NAME, DEFAULT_CHIPS, welcome, type Action, type Context, type Reply } from '@/lib/assistant';
import { haptic } from '@/lib/device';
import { useLayout } from '@/lib/layout';
import { useApp } from '@/store/useApp';
import { Colors, Fonts, isDark, Palette, Radius, Space } from '@/theme/tokens';

type Msg = { id: string; from: 'bot' | 'me'; text: string; actions?: Action[] };

/** Screens where a floating helper would get in the way (camera, forms, full-screen flows). */
const HIDE_ON = ['/checkin', '/host', '/onboarding', '/officer', '/quiz', '/countdown'];

let counter = 0;
const nextId = () => `m${++counter}`;

/**
 * Cougar Guide: a friendly, always-available chat helper. Floats over every screen,
 * answers in plain language and jumps straight to the page you need.
 */
export function Assistant() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { wide } = useLayout();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const hidden = HIDE_ON.some((p) => pathname.startsWith(p));

  if (hidden) return null;

  const bottom = wide ? 28 : Math.max(insets.bottom, 10) + 66 + 16;
  return (
    <>
      <Animated.View entering={FadeInUp.delay(600).springify()} style={[styles.fabWrap, { bottom, right: wide ? 28 : 16 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${BOT_NAME} chat helper`}
          onPress={() => {
            haptic.tap();
            setSeen(true);
            setOpen(true);
          }}
          style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.fab, hovered && { transform: [{ scale: 1.06 }] }, pressed && { transform: [{ scale: 0.94 }] }]}>
          <Icon name="chatbubble-ellipses" size={26} color="#fff" />
          {!seen && <View style={styles.fabDot} />}
        </Pressable>
        {wide && !seen && (
          <Animated.View entering={FadeInDown.delay(1400)} style={styles.fabHint}>
            <T style={styles.fabHintText}>Need help finding something? 👋</T>
          </Animated.View>
        )}
      </Animated.View>
      <Modal visible={open} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <ChatSheet onClose={() => setOpen(false)} wide={wide} />
      </Modal>
    </>
  );
}

function ChatSheet({ onClose, wide }: { onClose: () => void; wide: boolean }) {
  const insets = useSafeAreaInsets();
  const onboarded = useApp((s) => s.onboarded);
  const profile = useApp((s) => s.profile);
  const events = useApp((s) => s.events);
  const ctx = useMemo<Context>(() => ({ onboarded, name: profile.name, role: profile.role, contestId: profile.contestId, events }), [onboarded, profile, events]);

  const [msgs, setMsgs] = useState<Msg[]>(() => {
    const w = welcome(ctx);
    return [{ id: nextId(), from: 'bot', text: w.text }];
  });
  const [chips, setChips] = useState<string[]>(DEFAULT_CHIPS);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const deliver = useCallback((reply: Reply) => {
    setTyping(false);
    setMsgs((m) => [...m, { id: nextId(), from: 'bot', text: reply.text, actions: reply.actions }]);
    setChips(reply.chips ?? DEFAULT_CHIPS);
  }, []);

  const send = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean || typing) return;
      haptic.tap();
      setDraft('');
      setChips([]);
      setMsgs((m) => [...m, { id: nextId(), from: 'me', text: clean }]);
      setTyping(true);
      const reply = ask(clean, ctx);
      // A short, human pause so the reply doesn't feel robotic.
      timer.current = setTimeout(() => deliver(reply), 450 + Math.min(600, reply.text.length * 2));
    },
    [ctx, typing, deliver],
  );

  const act = (a: Action) => {
    haptic.tap();
    if (a.url) {
      WebBrowser.openBrowserAsync(a.url).catch(() => {});
      return;
    }
    if (a.route) {
      onClose();
      // Let the modal close before the screen changes so the transition is clean.
      setTimeout(() => router.push(a.route!), Platform.OS === 'web' ? 0 : 250);
    }
  };

  const toEnd = () => scroll.current?.scrollToEnd({ animated: true });

  const sheet = (
    <View style={[styles.sheet, wide ? styles.sheetWide : { paddingTop: insets.top + 6, paddingBottom: Math.max(insets.bottom, 10) }]}>
      {/* header */}
      <View style={styles.head}>
        <View style={styles.avatar}>
          <T style={{ fontSize: 22 }}>🐾</T>
          <View style={styles.online} />
        </View>
        <View style={{ flex: 1 }}>
          <T style={styles.name}>{BOT_NAME}</T>
          <T style={styles.sub}>Always happy to help · Online</T>
        </View>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close chat" style={styles.close}>
          <Icon name="close" size={20} color={Colors.text} />
        </Pressable>
      </View>

      {/* messages */}
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={styles.list} onContentSizeChange={toEnd} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {msgs.map((m) => (
          <Bubble key={m.id} msg={m} onAction={act} />
        ))}
        {typing && <TypingDots />}
      </ScrollView>

      {/* quick replies */}
      {chips.length > 0 && !typing && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipStrip} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          {chips.map((c) => (
            <Pressable key={c} onPress={() => send(c)} style={({ hovered }: { hovered?: boolean }) => [styles.chip, hovered && { backgroundColor: Colors.tint }]}>
              <T style={styles.chipText}>{c}</T>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* composer */}
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={() => send(draft)}
          placeholder="Ask me anything…"
          placeholderTextColor={Colors.textFaint}
          returnKeyType="send"
          blurOnSubmit={false}
          autoCorrect
          style={styles.input}
          accessibilityLabel="Message"
        />
        <Pressable
          onPress={() => send(draft)}
          disabled={!draft.trim() || typing}
          accessibilityRole="button"
          accessibilityLabel="Send"
          style={({ pressed }) => [styles.send, (!draft.trim() || typing) && { opacity: 0.35 }, pressed && { transform: [{ scale: 0.92 }] }]}>
          <Icon name="arrow-up" size={20} color="#fff" />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.backdropWrap}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close chat" />
      {wide ? (
        <View style={{ position: 'absolute', right: 28, bottom: 28 }}>{sheet}</View>
      ) : (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
          {sheet}
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

function Bubble({ msg, onAction }: { msg: Msg; onAction: (a: Action) => void }) {
  const me = msg.from === 'me';
  return (
    <Animated.View entering={FadeInUp.duration(220)} style={[styles.row, me && { justifyContent: 'flex-end' }]}>
      {!me && (
        <View style={styles.miniAvatar}>
          <T style={{ fontSize: 13 }}>🐾</T>
        </View>
      )}
      <View style={{ maxWidth: '82%', gap: 8 }}>
        <View style={[styles.bubble, me ? styles.bubbleMe : styles.bubbleBot]}>
          <T style={[styles.bubbleText, me && { color: '#fff' }]}>{msg.text}</T>
        </View>
        {msg.actions && msg.actions.length > 0 && (
          <View style={styles.actions}>
            {msg.actions.map((a) => (
              <Pressable
                key={a.label + (a.url ?? String(a.route))}
                onPress={() => onAction(a)}
                accessibilityRole="button"
                style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.action, hovered && { backgroundColor: Colors.surfaceHi, borderColor: Colors.border }, pressed && { opacity: 0.8 }]}>
                <Icon name={a.icon} size={15} color={a.url ? Colors.chalk : Colors.primaryText} />
                <T style={styles.actionText} numberOfLines={1}>
                  {a.label}
                </T>
                <Icon name={a.url ? 'open-outline' : 'chevron-forward'} size={13} color={Colors.textFaint} />
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

function TypingDots() {
  return (
    <Animated.View entering={FadeInUp.duration(180)} style={styles.row}>
      <View style={styles.miniAvatar}>
        <T style={{ fontSize: 13 }}>🐾</T>
      </View>
      <View style={[styles.bubble, styles.bubbleBot, { flexDirection: 'row', gap: 5, paddingVertical: 14 }]}>
        {[0, 1, 2].map((i) => (
          <Dot key={i} delay={i * 140} />
        ))}
      </View>
    </Animated.View>
  );
}

function Dot({ delay }: { delay: number }) {
  const v = useSharedValue(0.3);
  useEffect(() => {
    v.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 320, easing: Easing.inOut(Easing.quad) }), withTiming(0.3, { duration: 320, easing: Easing.inOut(Easing.quad) })), -1, false));
  }, [delay, v]);
  const st = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: (1 - v.value) * 3 }] }));
  return <Animated.View style={[styles.dot, st]} />;
}

const glass = Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as object) : {};

const styles = StyleSheet.create({
  fabWrap: { position: 'absolute', zIndex: 900, alignItems: 'flex-end', gap: 10 },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Palette.skillsRed,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.skillsRed,
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  fabDot: { position: 'absolute', top: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: Palette.torch, borderWidth: 2, borderColor: Colors.bg },
  fabHint: { position: 'absolute', right: 70, bottom: 12, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.borderSoft, borderRadius: Radius.pill, paddingVertical: 9, paddingHorizontal: 14, shadowColor: '#0B2545', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  fabHintText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: Colors.text, whiteSpace: 'nowrap' } as object,

  backdropWrap: { flex: 1, backgroundColor: isDark ? 'rgba(2,8,20,0.6)' : 'rgba(11,31,58,0.35)' },
  sheet: {
    backgroundColor: Colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    height: '88%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  sheetWide: {
    width: 420,
    height: 640,
    maxHeight: '85%' as unknown as number,
    borderRadius: 24,
    paddingBottom: 0,
    shadowColor: '#000',
    shadowOpacity: isDark ? 0.6 : 0.25,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 20 },
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Space.lg, paddingVertical: Space.md, borderBottomWidth: 1, borderBottomColor: Colors.borderSoft, backgroundColor: isDark ? 'rgba(12,26,47,0.9)' : 'rgba(255,255,255,0.9)', ...glass },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: isDark ? Colors.surfaceTop : '#FBE9E7', alignItems: 'center', justifyContent: 'center' },
  online: { position: 'absolute', right: 0, bottom: 0, width: 13, height: 13, borderRadius: 7, backgroundColor: Colors.success, borderWidth: 2, borderColor: Colors.bg },
  name: { fontFamily: Fonts.displayBold, fontSize: 18, color: Colors.text },
  sub: { fontFamily: Fonts.bodyMedium, fontSize: 12.5, color: Colors.textDim, marginTop: 1 },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.tint },

  list: { padding: Space.lg, gap: Space.md, paddingBottom: Space.xl },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  miniAvatar: { width: 26, height: 26, borderRadius: 13, backgroundColor: isDark ? Colors.surfaceTop : '#FBE9E7', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  bubble: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: 20 },
  bubbleBot: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.borderSoft, borderBottomLeftRadius: 6 },
  bubbleMe: { backgroundColor: Palette.skillsRed, borderBottomRightRadius: 6 },
  bubbleText: { fontFamily: Fonts.body, fontSize: 15.5, lineHeight: 22, color: Colors.text },
  actions: { gap: 6 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  actionText: { flex: 1, fontFamily: Fonts.bodySemi, fontSize: 14.5, color: Colors.text },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.textDim },

  chipStrip: { flexGrow: 0, flexShrink: 0, height: 48 },
  chips: { paddingHorizontal: Space.lg, gap: 8, alignItems: 'center', height: 48 },
  chip: { height: 36, justifyContent: 'center', paddingHorizontal: 14, borderRadius: Radius.pill, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  chipText: { fontFamily: Fonts.bodySemi, fontSize: 13.5, color: Colors.primaryText },

  composer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: Space.lg, paddingTop: Space.sm, paddingBottom: Space.md, borderTopWidth: 1, borderTopColor: Colors.borderSoft },
  input: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 18,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    fontFamily: Fonts.body,
    fontSize: 15.5,
    color: Colors.text,
  },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: Palette.skillsRed, alignItems: 'center', justifyContent: 'center' },
});
