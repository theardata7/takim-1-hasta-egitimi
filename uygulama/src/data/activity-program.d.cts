export type ExercisePlan = {
  name: string;
  category: string;
  icon: string;
  form: string;
  alternative: string;
  unit: string;
  defaultTarget: string;
  target: string;
  restSeconds: number;
  sets?: number;
};

export type ActivityDay = {
  day: number;
  phase: string;
  title: string;
  motivation: string;
  durationMinutes: number;
  difficulty: string;
  focus: string;
  recovery: boolean;
  warmup: ExercisePlan[];
  exercises: ExercisePlan[];
  cooldown: ExercisePlan[];
};

export const PHASES: {
  start: number;
  end: number;
  title: string;
  color: string;
}[];
export const MOVEMENTS: Record<string, Omit<ExercisePlan, "target" | "restSeconds">>;
export const PROGRAM_DAYS: ActivityDay[];
export function getActivityDay(day: number): ActivityDay | null;
