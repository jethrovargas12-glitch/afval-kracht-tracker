import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Screen, Txt, WeightChart } from '@/components/ui';
import { dateKey, keyToDate, longDate, minutes, weekDates } from '@/lib/format';
import { doneSets, volume } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import { useNow } from '@/lib/use-now';

export default function History() {
  const { data } = useStore();
  const week = new Set(weekDates(new Date(useNow(60_000))).map(dateKey));
  const thisWeek = data.sessions.filter((x) => week.has(x.date));
  const kg = Math.round(thisWeek.reduce((n, x) => n + volume(x.items), 0));
  return (
    <Screen>
      <Txt v="title">History</Txt>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {(
          [
            [String(thisWeek.length), 'this week'],
            [`${kg.toLocaleString('en-US')} kg`, 'lifted this week'],
            [String(data.sessions.length), 'in total'],
          ] as const
        ).map(([value, label]) => (
          <Card key={label} style={{ flex: 1, padding: 12 }}><Txt v="h2">{value}</Txt><Txt v="small">{label}</Txt></Card>
        ))}
      </View>

      {data.weights.length > 0 && data.profile && (
        <>
          <Txt v="section">Weight</Txt>
          <Card style={{ gap: 8 }}><WeightChart points={data.weights} goal={data.profile.goalKg} /><Txt v="small">The dashed line is your goal weight.</Txt></Card>
        </>
      )}

      <Txt v="section">Workouts</Txt>
      {data.sessions.length === 0 && <Card><Txt>No workouts yet. Your first one is waiting in Today.</Txt></Card>}
      {data.sessions.map((x) => (
        <Pressable key={x.id} accessibilityRole="link" accessibilityLabel={`${x.title}, ${longDate(keyToDate(x.date))}`} onPress={() => router.push({ pathname: '/history/[id]', params: { id: x.id } })} style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]}>
          <View style={{ flex: 1 }}>
            <Txt v="h3">{x.title}</Txt>
            <Txt v="small">{longDate(keyToDate(x.date))}{x.kind === 'strength' ? `, ${doneSets(x.items)} sets in ${minutes(x.seconds)}` : ''}</Txt>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.muted} />
        </Pressable>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 16 },
});
