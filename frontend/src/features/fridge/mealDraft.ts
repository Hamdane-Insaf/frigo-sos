import { createMealPreferences, buildSuggestionRequest, type MealPreferences } from "./mealPreferences";
import { parseAversions, parseBudget, type Profile } from "../profile/preferences";

export interface MealDraft {
  meal: MealPreferences;
  min: string;
  max: string;
  avoid: string;
}

export function startMeal(profile: Profile): MealDraft {
  const meal = createMealPreferences(profile);
  return {
    meal,
    min: String(meal.budget?.min_mad ?? ""),
    max: String(meal.budget?.max_mad ?? ""),
    avoid: meal.aversions.join(", "),
  };
}

export function mealBudget(draft: MealDraft) {
  return draft.meal.allow_missing_ingredients ? parseBudget(draft.min, draft.max) : null;
}

export function prepareMeal(ingredients: readonly { name: string }[], draft: MealDraft) {
  return buildSuggestionRequest(ingredients, {
    ...draft.meal,
    aversions: parseAversions(draft.avoid),
    budget: mealBudget(draft),
  });
}
