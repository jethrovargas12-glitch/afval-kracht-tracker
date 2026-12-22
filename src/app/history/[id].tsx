import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Poster } from '@/components/clip-player';
import { Btn, Card, Confirm, IconBtn, Screen, Txt } from '@/components/ui';
import { keyToDate, longDate, minutes } from '@/lib/format';
import { clipBySlug, doneSets, setText, volume } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function SessionDetail() {
  const { id, done } = useLocalSearchParams<{ id: string; done?: string }>();
  const { data, update } = useStore();
  const [ask, setAsk] = useState(false);
  const x = data.sessions.find((y) => y.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/history'));
  if (!x) return <Screen><IconBtn icon="chevron-back" label="Back" onPress={back} /><Txt v="h2">This workout no longer exists.</Txt></Screen>;
  return (
    <Screen>
      <IconBtn icon="chevron-back" label="Back" onPress={back} />
      {done === '1' && <Txt v="h3" color={C.lime}>Done, nice work!</Txt>}
      <Txt v="title">{x.title}</Txt>
      <Txt color={C.muted}>{longDate(keyToDate(x.date))}</Txt>
      {x.kind === 'strength' && (
        <Card style={s.stats}>
          <View><Txt v="h2">{minutes(x.seconds)}</Txt><Txt v="small">duration</Txt></View>
          <View><Txt v="h2">{doneSets(x.items)}</Txt><Txt v="small">sets</Txt></View>
          <View><Txt v="h2">{Math.round(volume(x.items)).toLocaleString('en-US')} kg</Txt><Txt v="small">lifted</Txt></View>
        </Card>
      )}
      {x.items.map((i) => {
        const clip = clipBySlug(i.slug);
        return (
          <Card key={i.slug} style={s.item}>
            {clip && <Poster clip={clip} />}
            <View style={{ flex: 1 }}><Txt v="h3">{clip?.name ?? i.slug}</Txt><Txt v="small">{i.sets.map(setText).join(', ')}</Txt></View>
          </Card>
        );
      })}
      <Btn small kind="danger" icon="trash-outline" label="Delete workout" onPress={() => setAsk(true)} style={{ marginTop: 12 }} />
      <Confirm open={ask} title="Delete this workout?" body="You can’t undo this." yes="Delete" onNo={() => setAsk(false)} onYes={() => { setAsk(false); back(); update((d) => ({ ...d, sessions: d.sessions.filter((y) => y.id !== id) })); }} />
    </Screen>
  );
}

const s = StyleSheet.create({
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
});
