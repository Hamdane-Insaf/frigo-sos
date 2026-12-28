export interface Ingredient {
  id: string;
  name: string;
}

export type FridgeStep =
  | "capture"
  | "preview"
  | "analysis"
  | "ingredients"
  | "preferences";

export type IngredientSource = "manual" | "scan";