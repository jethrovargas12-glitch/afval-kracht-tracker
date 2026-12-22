import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from '@/lib/theme';

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.line, height: 62 + bottom, paddingTop: 4 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        sceneStyle: { backgroundColor: C.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ focused }) => <Ionicons name="today-outline" size={23} color={focused ? C.accent : C.muted} /> }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: ({ focused }) => <Ionicons name="barbell-outline" size={23} color={focused ? C.accent : C.muted} /> }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: ({ focused }) => <Ionicons name="stats-chart-outline" size={22} color={focused ? C.accent : C.muted} /> }} />
    </Tabs>
  );
}
