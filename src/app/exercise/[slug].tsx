import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ClipPlayer } from '@/components/clip-player';
import { Btn, Card, Chip, IconBtn, Screen, Txt } from '@/components/ui';
import { keyToDate, longDate } from '@/lib/format';
import { clipBySlug, doseFor, lastSets, loadsShoulder, setText } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function ExerciseDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, update } = useStore();
  const clip = clipBySlug(slug);
  const back = <IconBtn icon="chevron-back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/library'))} />;
  if (!clip) return <Screen>{back}<Txt v="h2">This exercise doesn’t exist.</Txt></Screen>;

  const dose = doseFor(slug);
  const last = lastSets(data.sessions, slug);
  const inCustom = data.custom.includes(slug);
  const blocked = data.profile?.shoulder === 'rehab' && loadsShoulder(slug);
  return (
    <Screen
      footer={
        <SafeAreaView edges={['bottom']} style={s.footer}>
          <Btn
            label={inCustom ? 'Remove from my workout' : 'Add to my workout'}
            kind={inCustom ? 'ghost' : 'primary'}
            icon={inCustom ? 'remove' : 'add'}
            onPress={() => update((d) => ({ ...d, custom: inCustom ? d.custom.filter((x) => x !== slug) : [...d.custom, slug] }))}
          />
        </SafeAreaView>
      }>
      {back}
      <ClipPlayer clip={clip} />
      <Txt v="title" style={{ fontSize: 28, marginTop: 4 }}>{clip.name}</Txt>
      {blocked && <Card style={{ borderColor: C.warn }}><Txt color={C.warn}>Loads your arm or shoulder. In recovery mode your workouts skip this exercise.</Txt></Card>}
      <View style={s.wrap}>{[...clip.primary, ...clip.secondary, ...clip.equipment, clip.difficulty[0].toUpperCase() + clip.difficulty.slice(1)].map((t, i) => <Chip key={`${t}${i}`} label={t} />)}</View>
      <Card style={{ gap: 4 }}>
        <Txt v="h3">{dose.sets} sets of {dose.reps}, {dose.rest} s rest</Txt>
        <Txt v="small">{last ? `Last on ${longDate(keyToDate(last.date))}: ${last.sets.map(setText).join(', ')}` : 'Not logged yet'}</Txt>
      </Card>
      <Txt v="section">How to do it</Txt>
      {clip.instructions.map((t, i) => (
        <View key={t} style={s.line}>
          <Txt v="h3" color={C.accent} style={{ width: 22, lineHeight: 22 }}>{i + 1}</Txt>
          <Txt style={{ flex: 1 }}>{t}</Txt>
        </View>
      ))}
      <Txt v="section">Common mistakes</Txt>
      {clip.mistakes.map((t) => (
        <View key={t} style={s.line}>
          <Txt v="h3" color={C.warn} style={{ width: 22, lineHeight: 22 }}>!</Txt>
          <Txt style={{ flex: 1 }}>{t}</Txt>
        </View>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  line: { flexDirection: 'row', gap: 8 },
  footer: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1, borderTopColor: C.line },
});
