export type ActivityProgress = {
  version: 1;
  completedDays: number[];
  completedDates: Record<number, string>;
  minutesByDate: Record<string, number>;
  totalMinutes: number;
  completedExercises: number;
};

export const MILESTONES: number[];
export function createEmptyProgress(): ActivityProgress;
export function isProgressRecord(value: unknown): value is ActivityProgress;
export function parseActivityProgress(serialized: string | null): ActivityProgress;
export function mergeActivityProgress(
  localProgress: ActivityProgress,
  remoteProgress: ActivityProgress
): ActivityProgress;
export function recordCompletedDay(
  progress: ActivityProgress,
  day: number,
  date: string,
  durationMinutes: number,
  exerciseCount: number
): ActivityProgress;
export function getActivitySummary(progress: ActivityProgress): {
  completedDays: number;
  remainingDays: number;
  percent: number;
  totalMinutes: number;
  completedExercises: number;
  currentStreak: number;
  bestStreak: number;
  milestones: number[];
  nextDay: number | null;
};
export function getLastSevenDays(
  progress: ActivityProgress,
  now?: Date
): { date: string; label: string; completed: number; minutes: number }[];
