export type MuscleId =
  | "shoulders"
  | "chest"
  | "biceps"
  | "forearms"
  | "core"
  | "quadriceps"
  | "shins"
  | "trapezius"
  | "rearShoulders"
  | "triceps"
  | "lats"
  | "backCore"
  | "glutes"
  | "hamstrings"
  | "calves";

export function getExerciseMuscles(movementName: string): {
  matched: boolean;
  muscles: MuscleId[];
  focus: string;
};
