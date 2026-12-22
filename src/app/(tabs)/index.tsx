import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Poster } from '@/components/clip-player';
import { Btn, Card, CheckCircle, Chip, Confirm, Field, IconBtn, Ring, Screen, Txt } from '@/components/ui';
import { dateKey, dayShort, longDate, num, parseNum, weekDates } from '@/lib/format';
import { available, buildWorkout, clipBySlug, doneSets, isStrength, PLAN, STRENGTH_KEYS, TEMPLATES } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import type { DayLog, StrengthKey } from '@/lib/types';
import { useNow } from '@/lib/use-now';

export default function Today() {
  const { data, update, saveFailed } = useStore();
  const now = new Date(useNow(30_000));
  const today = dateKey(now);
  const [pending, setPending] = useState<{ title: string; slugs: string[] } | null>(null);
  const profile = data.profile;
  if (!profile) return null;

  const plan = profile.week[now.getDay()];
  const day: DayLog = data.days[today] ?? {};
  const setDay = (patch: DayLog) => update((d) => ({ ...d, days: { ...d.days, [today]: { ...d.days[today], ...patch } } }));
  const doneDates = new Set(data.sessions.map((x) => x.date));
  const planDone = data.sessions.some((x) => x.date === today && x.title === PLAN[plan].label);

  const begin = (title: string, slugs: string[]) => {
    update((d) => ({ ...d, active: buildWorkout(title, slugs, d.sessions) }));
    router.push('/workout');
  };
  const start = (title: string, slugs: string[]) => {
    if (data.active) setPending({ title, slugs });
    else begin(title, slugs);
  };
  const slugsOf = (k: StrengthKey) => available(TEMPLATES[k].slugs, profile.shoulder);
  const logActivity = () =>
    update((d) => ({
      ...d,
      sessions: [{ id: String(Date.now()), kind: 'activity', title: PLAN[plan].label, date: today, endedAt: Date.now(), seconds: 0, items: [] }, ...d.sessions],
    }));

  const heroSlugs = isStrength(plan) ? slugsOf(plan) : [];
  const custom = available(data.custom, profile.shoulder);

  return (
    <Screen>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Txt v="small">{longDate(now)}</Txt>
          <Txt v="title">{profile.name ? `Hi ${profile.name}` : 'Today'}</Txt>
        </View>
        <IconBtn icon="settings-outline" label="Edit profile" onPress={() => router.push('/onboarding')} />
      </View>
      {saveFailed && <Card style={{ borderColor: C.danger }}><Txt color={C.danger}>Saving isn’t working. Free up space on your phone, or your changes will be lost.</Txt></Card>}

      {data.active && (
        <Card style={{ borderColor: C.lime, gap: 10 }}>
          <Txt v="h3">{data.active.title} is in progress</Txt>
          <Txt v="small">{doneSets(data.active.items)} of {data.active.items.reduce((n, i) => n + i.sets.length, 0)} sets done</Txt>
          <Btn label="Continue" kind="lime" icon="play" onPress={() => router.push('/workout')} />
        </Card>
      )}

      <Card style={s.hero}>
        <Txt v="small" color="#ffb28d">Planned for today</Txt>
        <Txt v="title" style={{ fontSize: 28 }}>{PLAN[plan].label}</Txt>
        <Txt color="#cdbdb1">{PLAN[plan].tip}</Txt>
        {isStrength(plan) && heroSlugs.length > 0 && (
          <>
            <View style={s.posters}>{heroSlugs.slice(0, 3).map((x) => { const c = clipBySlug(x); return c ? <Poster key={x} clip={c} /> : null; })}</View>
            <Txt v="small" color="#cdbdb1">{heroSlugs.length} exercises{profile.shoulder === 'rehab' ? ', adjusted for your shoulder' : ''}</Txt>
            <Btn label={planDone ? 'Go again' : 'Start workout'} icon="play" kind={planDone ? 'ghost' : 'primary'} onPress={() => start(TEMPLATES[plan].title, heroSlugs)} />
          </>
        )}
        {isStrength(plan) && heroSlugs.length === 0 && <Txt>Recovery mode leaves nothing here. Choose another workout below.</Txt>}
        {!isStrength(plan) && plan !== 'rest' && (planDone ? <Txt color={C.lime} style={{ fontWeight: '700' }}>Done today</Txt> : <Btn label="Mark as done" icon="checkmark" onPress={logActivity} />)}
      </Card>

      <View style={s.week}>
        {weekDates(now).map((d) => {
          const key = dateKey(d);
          const done = doneDates.has(key);
          const rest = profile.week[d.getDay()] === 'rest';
          return (
            <View key={key} accessible accessibilityLabel={`${longDate(d)}: ${PLAN[profile.week[d.getDay()]].label}${done ? ', done' : ''}`} style={[s.day, key === today && { borderColor: C.accent }]}>
              <Txt v="small">{dayShort(d.getDay())}</Txt>
              <Txt v="h3">{d.getDate()}</Txt>
              <View style={[s.dot, { backgroundColor: done ? C.lime : rest ? 'transparent' : '#5a6472' }]} />
            </View>
          );
        })}
      </View>

      <Txt v="section">Other workouts</Txt>
      <View style={s.wrap}>
        {STRENGTH_KEYS.filter((k) => k !== plan && slugsOf(k).length > 0).map((k) => <Chip key={k} label={TEMPLATES[k].title} onPress={() => start(TEMPLATES[k].title, slugsOf(k))} />)}
        {custom.length > 0 && <Chip label={`My workout (${custom.length})`} onPress={() => start('My workout', custom)} />}
      </View>
      {data.custom.length === 0 && <Txt v="small">Build your own workout in the Library.</Txt>}

      <Txt v="section">Tendon isometrics</Txt>
      <Card style={{ gap: 14 }}>
        {(
          [
            ['tendonAm', '07:00', 'Knee & Achilles', 'Wall sit on your toes, calf raise hold'],
            ['tendonPm', '19:30', 'Shoulder & weakest tendon', 'Push-up hold or wall press'],
          ] as const
        ).map(([key, time, title, body]) => (
          <View key={key} style={s.tendon}>
            <Txt v="h3" color={C.blue} style={{ width: 50 }}>{time}</Txt>
            <View style={{ flex: 1 }}>
              <Txt v="h3">{title}</Txt>
              <Txt v="small">{body}</Txt>
            </View>
            <CheckCircle on={!!day[key]} label={title} onPress={() => setDay({ [key]: !day[key] })} />
          </View>
        ))}
        <Txt v="small">Hold 3 × 35 s, rest 45 s, discomfort no higher than 3–4 out of 10.</Txt>
      </Card>

      <Txt v="section">Nutrition</Txt>
      <Card style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row' }}>
          <Ring value={day.kcal} goal={profile.kcalGoal} color={C.accent} label="Calories" unit="kcal" />
          <Ring value={day.protein} goal={profile.proteinGoal} color={C.blue} label="Protein" unit="g" />
        </View>
        <AddFood onAdd={(kcal, protein) => setDay({ kcal: Math.max(0, (day.kcal ?? 0) + kcal), protein: Math.max(0, (day.protein ?? 0) + protein) })} />
        {(day.kcal !== undefined || day.protein !== undefined) && <Btn small kind="ghost" label="Reset today" onPress={() => setDay({ kcal: undefined, protein: undefined })} />}
      </Card>

      <Txt v="section">Weight</Txt>
      <WeightCard today={today} />

      <Confirm
        open={pending !== null}
        title="Start a new workout?"
        body={`${data.active?.title ?? 'Your workout'} is still in progress. Its sets won’t be saved.`}
        yes="Stop it and start new"
        onNo={() => setPending(null)}
        onYes={() => {
          const p = pending;
          setPending(null);
          if (p) begin(p.title, p.slugs);
        }}
      />
    </Screen>
  );
}

function AddFood({ onAdd }: { onAdd: (kcal: number, protein: number) => void }) {
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const k = kcal.trim() === '' ? 0 : parseNum(kcal);
  const p = protein.trim() === '' ? 0 : parseNum(protein);
  const ok = k !== null && p !== null && k + p > 0 && k <= 6000 && p <= 400;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field label="Add calories" value={kcal} onChangeText={setKcal} keyboardType="number-pad" placeholder="kcal" style={s.half} />
        <Field label="Add protein" value={protein} onChangeText={setProtein} keyboardType="number-pad" placeholder="grams" style={s.half} />
      </View>
      <Btn small label="Add meal" disabled={!ok} onPress={() => { onAdd(Math.round(k ?? 0), Math.round(p ?? 0)); setKcal(''); setProtein(''); }} />
    </View>
  );
}

function WeightCard({ today }: { today: string }) {
  const { data, update } = useStore();
  const [text, setText] = useState('');
  const last = data.weights.at(-1);
  const profile = data.profile;
  const kg = parseNum(text);
  const ok = kg !== null && kg >= 40 && kg <= 250;
  if (!profile) return null;
  const diff = last ? last.kg - profile.startKg : 0;
  const toGo = last ? last.kg - profile.goalKg : 0;
  return (
    <Card style={{ gap: 12 }}>
      <View>
        <Txt v="title">{last ? num(last.kg) : '–'} kg</Txt>
        <Txt v="small">{diff > 0 ? '+' : ''}{num(diff)} kg since you started{Math.abs(toGo) >= 0.05 ? `, ${num(Math.abs(toGo))} kg to your goal` : ', goal reached'}</Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-end' }}>
        <Field label="Today’s weight (kg)" value={text} onChangeText={setText} keyboardType="decimal-pad" placeholder={last ? num(last.kg) : 'kg'} style={s.half} />
        <Btn
          label="Log"
          disabled={!ok}
          onPress={() => {
            if (kg === null) return;
            const value = Math.round(kg * 10) / 10;
            update((d) => ({ ...d, weights: [...d.weights.filter((w) => w.date !== today), { date: today, kg: value }].sort((a, b) => a.date.localeCompare(b.date)) }));
            setText('');
          }}
        />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hero: { backgroundColor: '#2a1a11', borderColor: '#5a3622', gap: 12, borderRadius: 26 },
  posters: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  week: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 9, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  dot: { width: 7, height: 7, borderRadius: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  half: { flex: 1 },
  tendon: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
