import type { VideoSource } from 'expo-video';

export interface Clip {
  slug: string;
  name: string;
  primary: string[];
  secondary: string[];
  equipment: string[];
  difficulty: string;
  description: string;
  instructions: string[];
  mistakes: string[];
  /** require()-asset */
  video: VideoSource;
  poster: number | null;
}

export type StrengthKey = 'legs' | 'push' | 'pull' | 'full';
export type PlanKey = StrengthKey | 'rest' | 'kickboxing' | 'bouldering' | 'run';
/** Index = Date.getDay(): 0 is Sunday. */
export type WeekPlan = PlanKey[];
export type ShoulderMode = 'full' | 'rehab';

export interface Profile {
  name: string;
  startKg: number;
  goalKg: number;
  kcalGoal: number;
  proteinGoal: number;
  shoulder: ShoulderMode;
  week: WeekPlan;
}

export interface SetLog {
  reps: number;
  kg: number;
  done: boolean;
}
export interface WorkoutItem {
  slug: string;
  rest: number;
  sets: SetLog[];
}
export interface ActiveWorkout {
  id: string;
  title: string;
  startedAt: number;
  index: number;
  items: WorkoutItem[];
  /** When the rest ends (ms), so it stays right while the app is in the background. */
  restUntil: number | null;
}
export interface Session {
  id: string;
  kind: 'strength' | 'activity';
  title: string;
  /** Local date, YYYY-MM-DD */
  date: string;
  endedAt: number;
  seconds: number;
  items: WorkoutItem[];
}
export interface DayLog {
  kcal?: number;
  protein?: number;
  tendonAm?: boolean;
  tendonPm?: boolean;
}
export interface AppData {
  profile: Profile | null;
  weights: { date: string; kg: number }[];
  days: Record<string, DayLog>;
  sessions: Session[];
  /** Slugs of the user's own workout */
  custom: string[];
  active: ActiveWorkout | null;
}
