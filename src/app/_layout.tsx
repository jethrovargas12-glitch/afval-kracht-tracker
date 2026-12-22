import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider, useStore } from '@/lib/store';
import { C } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();
const hideSplash = () => {
  SplashScreen.hideAsync();
};

export default function RootLayout() {
  return (
    <StoreProvider onReady={hideSplash}>
      <StatusBar style="light" />
      <Routes />
    </StoreProvider>
  );
}

function Routes() {
  const { data } = useStore();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Protected guard={data.profile !== null}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="exercise/[slug]" />
        <Stack.Screen name="workout" options={{ gestureEnabled: false }} />
        <Stack.Screen name="history/[id]" />
      </Stack.Protected>
      <Stack.Screen name="onboarding" />
    </Stack>
  );
}
