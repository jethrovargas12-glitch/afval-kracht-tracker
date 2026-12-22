import { clips } from '@/generated/clips';
import { short } from './format';
import type { ActiveWorkout, Clip, PlanKey, Session, ShoulderMode, StrengthKey, WeekPlan, WorkoutItem } from './types';

export const clipBySlug = (slug: string): Clip | undefined => clips.find((c) => c.slug === slug);

interface Dose {
  sets: number;
  reps: number;
  rest: number;
  kg: number;
}
const DEFAULT_DOSE: Dose = { sets: 3, reps: 10, rest: 60, kg: 0 };
const DOSES: Record<string, Dose> = {
  'dumbbell-goblet-squat': { sets: 3, reps: 10, rest: 75, kg: 16 },
  'single-legged-romanian-deadlifts': { sets: 3, reps: 8, rest: 60, kg: 0 },
  'barbell-hip-thrust': { sets: 3, reps: 10, rest: 75, kg: 40 },
  'dumbbell-single-leg-calf-raise': { sets: 3, reps: 15, rest: 45, kg: 0 },
  supermans: { sets: 3, reps: 10, rest: 30, kg: 0 },
  'dumbbell-seated-overhead-press': { sets: 3, reps: 8, rest: 75, kg: 12 },
  'machine-pec-fly': { sets: 3, reps: 12, rest: 60, kg: 30 },
  'dumbbell-decline-skullcrusher': { sets: 3, reps: 10, rest: 60, kg: 8 },
  'machine-pulldown': { sets: 3, reps: 10, rest: 60, kg: 40 },
  'cable-row-bar-standing-row': { sets: 3, reps: 12, rest: 60, kg: 25 },
  'ez-bar-preacher-curl': { sets: 3, reps: 10, rest: 60, kg: 15 },
  'kettlebell-swing': { sets: 3, reps: 15, rest: 60, kg: 16 },
};
export const doseFor = (slug: string): Dose => DOSES[slug] ?? DEFAULT_DOSE;

/** Barely load the shoulder or arm; everything else is dropped in recovery mode. */
const REHAB_SAFE = new Set(['single-legged-romanian-deadlifts', 'barbell-hip-thrust', 'dumbbell-single-leg-calf-raise']);
export const loadsShoulder = (slug: string) => !REHAB_SAFE.has(slug);

export const TEMPLATES: Record<StrengthKey, { title: string; slugs: string[] }> = {
  legs: {
    title: 'Legs & Core',
    slugs: ['dumbbell-goblet-squat', 'single-legged-romanian-deadlifts', 'barbell-hip-thrust', 'dumbbell-single-leg-calf-raise', 'supermans'],
  },
  push: { title: 'Push', slugs: ['dumbbell-seated-overhead-press', 'machine-pec-fly', 'dumbbell-decline-skullcrusher'] },
  pull: { title: 'Pull', slugs: ['machine-pulldown', 'cable-row-bar-standing-row', 'ez-bar-preacher-curl'] },
  full: {
    title: 'Full body',
    slugs: ['kettlebell-swing', 'dumbbell-goblet-squat', 'dumbbell-seated-overhead-press', 'cable-row-bar-standing-row', 'supermans'],
  },
};
export const STRENGTH_KEYS: StrengthKey[] = ['legs', 'push', 'pull', 'full'];

export const PLAN: Record<PlanKey, { label: string; tip: string }> = {
  legs: { label: 'Legs & Core', tip: 'Lower for 3 seconds, no bouncing.' },
  push: { label: 'Push', tip: 'Only if your shoulder loosened up within 24 hours.' },
  pull: { label: 'Pull', tip: 'Keep your shoulder blades down.' },
  full: { label: 'Full body', tip: 'Everything in one session.' },
  rest: { label: 'Rest', tip: 'Active recovery: an easy walk and your tendon isometrics.' },
  kickboxing: { label: 'Kickboxing', tip: 'Footwork, combinations and kicks. 24-hour rule if you feel stiff.' },
  bouldering: { label: 'Bouldering', tip: 'Warm up well, and no dynos when you’re tired.' },
  run: { label: 'Zone 2 run', tip: '30–45 min at talking pace, soft ground, once a week at most.' },
};
export const PLAN_KEYS: PlanKey[] = ['rest', 'legs', 'push', 'pull', 'full', 'kickboxing', 'bouldering', 'run'];
export const DEFAULT_WEEK: WeekPlan = ['run', 'kickboxing', 'rest', 'legs', 'bouldering', 'rest', 'bouldering'];
export const isStrength = (k: PlanKey): k is StrengthKey => k in TEMPLATES;

const isAvailable = (slug: string, shoulder: ShoulderMode) =>
  !!clipBySlug(slug) && (shoulder === 'full' || !loadsShoulder(slug));
export const available = (slugs: string[], shoulder: ShoulderMode) => slugs.filter((s) => isAvailable(s, shoulder));

/** Most recently logged sets of an exercise; sessions are newest first. */
export const lastSets = (sessions: Session[], slug: string) => {
  for (const s of sessions) {
    const sets = s.items.find((i) => i.slug === slug)?.sets.filter((x) => x.done);
    if (sets?.length) return { date: s.date, sets };
  }
  return null;
};

export const buildWorkout = (title: string, slugs: string[], sessions: Session[]): ActiveWorkout => {
  const now = Date.now();
  const items: WorkoutItem[] = slugs.map((slug) => {
    const dose = doseFor(slug);
    const kg = lastSets(sessions, slug)?.sets.at(-1)?.kg ?? dose.kg;
    return { slug, rest: dose.rest, sets: Array.from({ length: dose.sets }, () => ({ reps: dose.reps, kg, done: false })) };
  });
  return { id: String(now), title, startedAt: now, index: 0, items, restUntil: null };
};

export const doneSets = (items: WorkoutItem[]) => items.reduce((n, i) => n + i.sets.filter((s) => s.done).length, 0);
export const volume = (items: WorkoutItem[]) =>
  items.reduce((n, i) => n + i.sets.reduce((m, s) => m + (s.done ? s.reps * s.kg : 0), 0), 0);
export const setText = (s: { reps: number; kg: number }) => (s.kg > 0 ? `${s.reps} × ${short(s.kg)} kg` : `${s.reps} reps`);

export { clips };
