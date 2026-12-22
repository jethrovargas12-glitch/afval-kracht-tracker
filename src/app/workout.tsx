import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ClipPlayer } from '@/components/clip-player';
import { Btn, Card, CheckCircle, Confirm, IconBtn, Screen, Txt } from '@/components/ui';
import { clock, dateKey, keyToDate, longDate, short } from '@/lib/format';
import { clipBySlug, doneSets, lastSets, setText } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import type { ActiveWorkout, SetLog } from '@/lib/types';
import { useNow } from '@/lib/use-now';

const buzz = () => {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

export default function Workout() {
  const { data } = useStore();
  // Finishing and stopping navigate themselves; this only catches a link opened with no active workout.
  if (!data.active) return <Redirect href="/" />;
  return <Player active={data.active} />;
}

function Player({ active }: { active: ActiveWorkout }) {
  // Browsers without wake lock support throw on deactivate; on a phone this changes nothing.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const { data, update } = useStore();
  const now = useNow(250);
  const [ask, setAsk] = useState<'stop' | 'finish' | null>(null);

  const item = active.items[active.index];
  const clip = clipBySlug(item.slug);
  const total = active.items.reduce((n, i) => n + i.sets.length, 0);
  const done = doneSets(active.items);
  const setIdx = item.sets.findIndex((x) => !x.done);
  const restLeft = active.restUntil ? Math.max(0, Math.ceil((active.restUntil - now) / 1000)) : 0;
  const last = lastSets(data.sessions, item.slug);

  const patch = (fn: (a: ActiveWorkout) => ActiveWorkout) => update((d) => (d.active ? { ...d, active: fn(d.active) } : d));
  const patchSet = (i: number, change: Partial<SetLog>) =>
    patch((a) => ({ ...a, items: a.items.map((it, n) => (n !== a.index ? it : { ...it, sets: it.sets.map((x, m) => (m === i ? { ...x, ...change } : x)) })) }));
  /** Also changes the open sets after it: you usually stay at the same weight. */
  const bump = (i: number, key: 'reps' | 'kg', delta: number) =>
    patch((a) => ({
      ...a,
      items: a.items.map((it, n) => {
        if (n !== a.index) return it;
        const value = Math.min(key === 'reps' ? 100 : 500, Math.max(key === 'reps' ? 1 : 0, it.sets[i][key] + delta));
        return { ...it, sets: it.sets.map((x, m) => (m === i || (m > i && !x.done) ? { ...x, [key]: value } : x)) };
      }),
    }));
  const go = (index: number) => patch((a) => ({ ...a, index }));

  useEffect(() => {
    if (!active.restUntil) return;
    const t = setTimeout(() => {
      buzz();
      update((d) => (d.active?.restUntil === active.restUntil && d.active ? { ...d, active: { ...d.active, restUntil: null } } : d));
    }, Math.max(0, active.restUntil - Date.now()));
    return () => clearTimeout(t);
  }, [active.restUntil, update]);

  const completeSet = () => {
    if (setIdx < 0) return;
    patch((a) => {
      const items = a.items.map((it, n) => (n !== a.index ? it : { ...it, sets: it.sets.map((x, m) => (m === setIdx ? { ...x, done: true } : x)) }));
      const open = (it: (typeof items)[number]) => it.sets.some((x) => !x.done);
      let index = a.index;
      if (!open(items[index])) {
        const after = items.findIndex((it, n) => n > a.index && open(it));
        const any = after >= 0 ? after : items.findIndex(open);
        if (any >= 0) index = any;
      }
      return { ...a, items, index, restUntil: items.some(open) ? Date.now() + item.rest * 1000 : null };
    });
  };
  const finish = () => {
    const endedAt = Date.now();
    const items = active.items.map((i) => ({ ...i, sets: i.sets.filter((x) => x.done) })).filter((i) => i.sets.length > 0);
    router.replace({ pathname: '/history/[id]', params: { id: active.id, done: '1' } });
    update((d) => ({
      ...d,
      active: null,
      sessions: [{ id: active.id, kind: 'strength', title: active.title, date: dateKey(new Date(endedAt)), endedAt, seconds: Math.round((endedAt - active.startedAt) / 1000), items }, ...d.sessions],
    }));
  };
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const allDone = done === total;

  return (
    <Screen
      footer={
        <SafeAreaView edges={['bottom']} style={s.footer}>
          {restLeft > 0 && (
            <View style={s.rest}>
              <View style={{ flex: 1 }} accessible accessibilityRole="timer">
                <Txt v="small" color="#ffb28d">Rest</Txt>
                <Txt v="title" style={{ fontVariant: ['tabular-nums'] }}>{clock(restLeft)}</Txt>
              </View>
              <Btn small kind="ghost" label="+15 s" onPress={() => patch((a) => ({ ...a, restUntil: (a.restUntil ?? Date.now()) + 15_000 }))} />
              <Btn small label="Skip" onPress={() => patch((a) => ({ ...a, restUntil: null }))} />
            </View>
          )}
          {allDone ? (
            <Btn kind="lime" icon="trophy" label="Finish workout" onPress={finish} />
          ) : setIdx >= 0 ? (
            <Btn kind="lime" icon="checkmark" label={`Complete set ${setIdx + 1}`} onPress={completeSet} />
          ) : (
            <Btn label="Go to the next open exercise" onPress={() => go(active.items.findIndex((i) => i.sets.some((x) => !x.done)))} />
          )}
        </SafeAreaView>
      }>
      <View style={s.head}>
        <IconBtn icon="chevron-down" label="Hide workout, keeps running" onPress={leave} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Txt v="h3">{active.title}</Txt>
          <Txt v="small" style={{ fontVariant: ['tabular-nums'] }}>{clock(Math.max(0, Math.floor((now - active.startedAt) / 1000)))}</Txt>
        </View>
        <IconBtn icon="close" label="Stop workout" color={C.danger} onPress={() => setAsk('stop')} />
      </View>
      <View style={s.bar} accessible accessibilityLabel={`${done} of ${total} sets done`}><View style={[s.fill, { width: `${(done / total) * 100}%` }]} /></View>

      {clip && <ClipPlayer key={item.slug} clip={clip} />}
      <View style={s.head}>
        <IconBtn icon="chevron-back" label="Previous exercise" disabled={active.index === 0} onPress={() => go(active.index - 1)} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Txt v="small">Exercise {active.index + 1} of {active.items.length}</Txt>
          <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/exercise/[slug]', params: { slug: item.slug } })}>
            <Txt v="h2" style={{ textAlign: 'center' }}>{clip?.name ?? item.slug}</Txt>
            <Txt v="small" color={C.accent} style={{ textAlign: 'center' }}>View instructions</Txt>
          </Pressable>
        </View>
        <IconBtn icon="chevron-forward" label="Next exercise" disabled={active.index === active.items.length - 1} onPress={() => go(active.index + 1)} />
      </View>
      {last && <Txt v="small" style={{ textAlign: 'center' }}>{longDate(keyToDate(last.date))}: {last.sets.map(setText).join(', ')}</Txt>}

      {item.sets.map((x, i) => (
        <Card key={i} style={[s.set, i === setIdx && { borderColor: C.accent }]}>
          <Txt v="h3" color={x.done ? C.lime : C.muted} style={{ width: 16 }}>{i + 1}</Txt>
          <Step label="reps" value={x.reps} onMinus={() => bump(i, 'reps', -1)} onPlus={() => bump(i, 'reps', 1)} set={i + 1} />
          <Step label="kg" value={x.kg} onMinus={() => bump(i, 'kg', -2.5)} onPlus={() => bump(i, 'kg', 2.5)} set={i + 1} />
          <CheckCircle on={x.done} label={`Set ${i + 1}`} onPress={() => (i === setIdx ? completeSet() : patchSet(i, { done: !x.done }))} />
        </Card>
      ))}
      {!allDone && done > 0 && <Btn small kind="ghost" label="Finish early" onPress={() => setAsk('finish')} style={{ marginTop: 6 }} />}

      <Confirm open={ask === 'stop'} title="Stop workout?" body="The sets from this workout won’t be saved." yes="Stop without saving" onNo={() => setAsk(null)} onYes={() => { setAsk(null); leave(); update((d) => ({ ...d, active: null })); }} />
      <Confirm open={ask === 'finish'} title="Finish early?" body={`${done} of ${total} sets will be saved.`} yes="Finish and save" kind="lime" onNo={() => setAsk(null)} onYes={() => { setAsk(null); finish(); }} />
    </Screen>
  );
}

function Step({ label, value, onMinus, onPlus, set }: { label: string; value: number; onMinus: () => void; onPlus: () => void; set: number }) {
  return (
    <View style={s.step}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Set ${set}: less ${label}`} onPress={onMinus} hitSlop={{ top: 8, bottom: 8, left: 6 }} style={s.pm}><Txt v="h2">−</Txt></Pressable>
      <View style={{ alignItems: 'center', minWidth: 42 }}>
        <Txt v="h3" style={{ fontVariant: ['tabular-nums'] }}>{short(value)}</Txt>
        <Txt v="small" style={{ fontSize: 12, lineHeight: 15 }}>{label}</Txt>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Set ${set}: more ${label}`} onPress={onPlus} hitSlop={{ top: 8, bottom: 8, right: 6 }} style={s.pm}><Txt v="h2">+</Txt></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.surface2, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.lime },
  set: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, paddingHorizontal: 12, paddingVertical: 10 },
  step: { flexDirection: 'row', alignItems: 'center' },
  pm: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: C.surface2 },
  rest: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, gap: 10, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg },
});
