export type ExercisePose =
  | "standing"
  | "supportedStand"
  | "relaxed"
  | "seated"
  | "ankleCircle"
  | "shoulderRoll"
  | "march"
  | "sideStep"
  | "wallPushStart"
  | "wallPushEnd"
  | "tiptoe"
  | "kneeExtension"
  | "legSide"
  | "legBack"
  | "wallPlank"
  | "hipHinge"
  | "seatedReach"
  | "weightShift"
  | "armsSide"
  | "walking"
  | "calfStretch"
  | "chestOpen";

export type ExerciseGuide = {
  diagram:
    | "breath"
    | "ankleCircles"
    | "shoulderRoll"
    | "supportedMarch"
    | "sideStep"
    | "chairRise"
    | "wallPush"
    | "heelRaise"
    | "seatedKneeExtend"
    | "hipAbduction"
    | "hipExtension"
    | "wallPlank"
    | "hipHinge"
    | "seatedReach"
    | "weightShift"
    | "lateralRaise"
    | "walk"
    | "calfStretch"
    | "chestOpen"
    | "coolDown";
  startPose: ExercisePose;
  endPose: ExercisePose;
  support: "none" | "chair" | "wall" | "support";
  steps: [string, string, string];
};

export function getExerciseGuide(movementName: string): ExerciseGuide | null;
