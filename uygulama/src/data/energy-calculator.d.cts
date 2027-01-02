export type EnergyInput = { age: string; height: string; weight: string; sex: "erkek" | "kadin"; activity: "az" | "hafif" | "orta" | "yuksek" };
export type EnergyErrors = Partial<Record<"age" | "height" | "weight" | "form", string>>;
export type EnergyResult = { ok: true; bmr: number; tdee: number; factor: number; macros: {protein: number; carbohydrate: number; fat: number} };
export function estimateEnergy(input: EnergyInput): EnergyResult | {ok: false; errors: EnergyErrors};
