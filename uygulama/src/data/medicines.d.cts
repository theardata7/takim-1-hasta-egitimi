export type MedicineDraft = {
  name: string;
  times: string[];
};

export type MedicineRecord = MedicineDraft & {
  id: string;
  taken: string[];
  notificationIds: string[];
  createdAt: string;
};

export function parseReminderTimes(
  value: string | string[]
): { times: string[]; error?: never } | { error: string; times?: never };
export function validateMedicineDraft(
  name: unknown,
  times: string | string[]
):
  | MedicineDraft
  | { error: string; name?: never; times?: never };
export function isMedicineRecord(value: unknown): value is MedicineRecord;
export function parseMedicineStorage(serialized: string | null): MedicineRecord[];
export function medicineTakenKey(date: string, time?: string): string;
export const MAX_MEDICINE_NAME_LENGTH: number;
export const MAX_DAILY_REMINDERS: number;
