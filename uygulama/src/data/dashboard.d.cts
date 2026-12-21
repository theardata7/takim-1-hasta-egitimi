export function dateKey(date: Date): string;
export type DashboardSummary = {
  water: { ml: number; goal: number | null } | null;
  pressure: { latest: { systolic: number; diastolic: number; date: string } | null } | null;
  activity: { days: number; percent: number; week: { date: string; label: string; completed: number; minutes: number }[] } | null;
  medicines: { taken: number; total: number } | null;
  meals: { count: number } | null;
};
export function dashboardSummary(records: Record<"water"|"pressure"|"activity"|"medicines"|"meals", string|null>, now?: Date): DashboardSummary;
