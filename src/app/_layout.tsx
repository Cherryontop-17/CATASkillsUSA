import { Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, Barlow_700Bold, Barlow_800ExtraBold, Barlow_900Black } from '@expo-google-fonts/barlow';
import { BarlowCondensed_600SemiBold, BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold, useFonts } from '@expo-google-fonts/barlow-condensed';
import { JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Assistant } from '@/components/assistant';
import { Launchpad } from '@/components/site/launchpad';
import { useApp } from '@/store/useApp';
import { Colors, isDark } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

const navTheme = {
  ...(isDark ? DarkTheme : DefaultTheme),
  colors: { ...(isDark ? DarkTheme : DefaultTheme).colors, background: Colors.bg, card: Colors.bg, primary: Colors.primary, text: Colors.text, border: Colors.border },
};

function useHydrated() {
  const [hydrated, setHydrated] = useState(() => useApp.persist.hasHydrated());
  useEffect(() => {
    const unsub = useApp.persist.onFinishHydration(() => setHydrated(true));
    // Hydration may finish between the first render and this subscription.
    if (useApp.persist.hasHydrated()) queueMicrotask(() => setHydrated(true));
    return unsub;
  }, []);
  return hydrated;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    Barlow_800ExtraBold,
    Barlow_900Black,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });
  const hydrated = useHydrated();
  const onboarded = useApp((s) => s.onboarded);
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ThemeProvider value={navTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg }, animation: 'slide_from_right' }}>
          {/* Public: anyone can browse the site / app without signing in. */}
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="event/[id]" />
          <Stack.Screen name="contest/[id]" />
          <Stack.Screen name="creed" />
          <Stack.Screen name="attire" />
          <Stack.Screen name="about" />
          <Stack.Screen name="parents" />
          <Stack.Screen name="countdown" />
          <Stack.Screen name="quiz/[deck]" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Protected guard={!onboarded}>
            <Stack.Screen name="onboarding" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </Stack.Protected>
          {/* Members only. */}
          <Stack.Protected guard={onboarded}>
            <Stack.Screen name="checkin" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="host" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="officer/post" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="officer/event" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="officer/pow" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="chapter" />
            <Stack.Screen name="pow" />
            <Stack.Screen name="profile" />
          </Stack.Protected>
        </Stack>
        <Assistant />
        <Launchpad />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
