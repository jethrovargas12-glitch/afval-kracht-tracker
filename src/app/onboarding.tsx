import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ClipPlayer } from '@/components/clip-player';
import { Btn, Chip, Field, IconBtn, Screen, Txt } from '@/components/ui';
import { dateKey, dayName, parseNum, short } from '@/lib/format';
import { clips, DEFAULT_WEEK, PLAN, PLAN_KEYS } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import type { ShoulderMode, WeekPlan } from '@/lib/types';

const STEPS = 4;
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
const range = (v: string, lo: number, hi: number, unit: string) => {
  const n = parseNum(v);
  return n === null || n < lo || n > hi ? `Enter ${lo}–${hi} ${unit}` : null;
};

export default function Onboarding() {
  const { data, update } = useStore();
  const p = data.profile;
  const editing = p !== null;
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [name, setName] = useState(p?.name ?? '');
  const [kg, setKg] = useState(short(data.weights.at(-1)?.kg ?? p?.startKg ?? 95));
  const [goal, setGoal] = useState(p ? short(p.goalKg) : '');
  const [kcal, setKcal] = useState(String(p?.kcalGoal ?? 2250));
  const [protein, setProtein] = useState(String(p?.proteinGoal ?? 185));
  const [shoulder, setShoulder] = useState<ShoulderMode>(p?.shoulder ?? 'full');
  const [week, setWeek] = useState<WeekPlan>(p?.week ?? DEFAULT_WEEK);

  const errors = {
    kg: range(kg, 40, 250, 'kg'),
    goal: range(goal, 40, 250, 'kg'),
    kcal: range(kcal, 1200, 6000, 'kcal'),
    protein: range(protein, 40, 400, 'g'),
  };
  const bodyInvalid = Object.values(errors).some(Boolean);
  const show = (e: string | null) => (tried ? e : null);

  const save = () => {
    const kgNow = parseNum(kg)!;
    const today = dateKey();
    update((d) => {
      const known = d.weights.at(-1)?.kg;
      return {
        ...d,
        profile: {
          name: name.trim(),
          startKg: d.profile?.startKg ?? kgNow,
          goalKg: parseNum(goal)!,
          kcalGoal: Math.round(parseNum(kcal)!),
          proteinGoal: Math.round(parseNum(protein)!),
          shoulder,
          week,
        },
        weights: known === kgNow ? d.weights : [...d.weights.filter((w) => w.date !== today), { date: today, kg: kgNow }],
      };
    });
    if (editing && router.canGoBack()) router.back();
    else router.replace('/');
  };
  const next = () => {
    if (step === 1 && bodyInvalid) {
      setTried(true);
      return;
    }
    if (step === STEPS - 1) save();
    else setStep(step + 1);
  };

  return (
    <Screen
      key={step}
      footer={
        <SafeAreaView edges={['bottom']} style={s.footer}>
          <Btn label={step === 0 && !editing ? 'Get started' : step === STEPS - 1 ? (editing ? 'Save' : 'Finish') : 'Next'} onPress={next} />
        </SafeAreaView>
      }>
      <View style={s.top}>
        {step > 0 ? <IconBtn icon="chevron-back" label="Previous step" onPress={() => setStep(step - 1)} /> : editing ? <IconBtn icon="close" label="Close without saving" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /> : null}
        <View style={s.dots} accessible accessibilityLabel={`Step ${step + 1} of ${STEPS}`}>
          {Array.from({ length: STEPS }, (_, i) => <View key={i} style={[s.dot, i <= step && { backgroundColor: C.accent }]} />)}
        </View>
      </View>

      {step === 0 && (
        <>
          {clips[0] && <ClipPlayer clip={clips.find((c) => c.slug === 'kettlebell-swing') ?? clips[0]} />}
          <Txt v="title" style={{ marginTop: 8 }}>{editing ? 'Your profile' : 'Welcome to Journey'}</Txt>
          <Txt color={C.muted}>Lose weight and get stronger while looking after your shoulder and tendons. Everything stays on this phone.</Txt>
          <Field label="Your name (optional)" value={name} onChangeText={setName} placeholder="Name" autoComplete="given-name" maxLength={30} style={{ marginTop: 8 }} />
        </>
      )}

      {step === 1 && (
        <>
          <Txt v="title">Your goals</Txt>
          <Txt color={C.muted}>You can change these at any time.</Txt>
          <View style={s.row}>
            <Field label="Current weight (kg)" value={kg} onChangeText={setKg} keyboardType="decimal-pad" error={show(errors.kg)} style={s.half} />
            <Field label="Goal weight (kg)" value={goal} onChangeText={setGoal} keyboardType="decimal-pad" placeholder="e.g. 88" error={show(errors.goal)} style={s.half} />
          </View>
          <View style={s.row}>
            <Field label="Calories per day" value={kcal} onChangeText={setKcal} keyboardType="number-pad" error={show(errors.kcal)} style={s.half} />
            <Field label="Protein per day (g)" value={protein} onChangeText={setProtein} keyboardType="number-pad" error={show(errors.protein)} style={s.half} />
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <Txt v="title">How is your shoulder?</Txt>
          <Txt color={C.muted}>This decides which exercises go into your workouts.</Txt>
          {(
            [
              ['full', 'Full program', 'Everything is allowed. Stiffness should be gone within 24 hours before you go heavy again.'],
              ['rehab', 'Recovery', 'Exercises that load your arm or shoulder are left out of your workouts.'],
            ] as const
          ).map(([key, title, body]) => (
            <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: shoulder === key }} aria-checked={shoulder === key} onPress={() => setShoulder(key)} style={[s.option, shoulder === key && { borderColor: C.accent, backgroundColor: '#241810' }]}>
              <Txt v="h3">{title}</Txt>
              <Txt v="small">{body}</Txt>
            </Pressable>
          ))}
        </>
      )}

      {step === 3 && (
        <>
          <Txt v="title">Your week</Txt>
          <Txt color={C.muted}>Choose what’s planned for each day.</Txt>
          {MONDAY_FIRST.map((dow) => (
            <View key={dow} style={{ gap: 8, marginTop: 6 }}>
              <Txt v="h3">{dayName(dow)}: {PLAN[week[dow]].label.toLowerCase()}</Txt>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {PLAN_KEYS.map((k) => <Chip key={k} label={PLAN[k].label} on={week[dow] === k} onPress={() => setWeek(week.map((old, i) => (i === dow ? k : old)))} />)}
              </ScrollView>
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44 },
  dots: { flex: 1, flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: C.line },
  row: { flexDirection: 'row', gap: 12, marginTop: 8 },
  half: { flex: 1 },
  option: { borderWidth: 2, borderColor: C.line, backgroundColor: C.surface, borderRadius: 20, padding: 18, gap: 6 },
  footer: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg },
});
