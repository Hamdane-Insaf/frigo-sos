import type { components } from "../../api/generated/schema";
import type { Profile } from "../profile/preferences";

type SuggestionRequest = components["schemas"]["SuggestionRequest"];
export const mealDurations = [15, 30, 45, 60, 90] as const;

export interface MealPreferences {
  servings: number;
  max_duration_minutes: (typeof mealDurations)[number];
  cuisine: Profile["cuisine"];
  diets: Profile["diets"];
  excluded_allergens: Profile["excluded_allergens"];
  equipment: Profile["equipment"];
  aversions: string[];
  allow_missing_ingredients: boolean;
  budget: Profile["budget"];
  language: Profile["language"];
}

// Les choix d'un repas restent indépendants du profil enregistré.
export function createMealPreferences(profile: Profile): MealPreferences {
  return {
    servings: 2,
    max_duration_minutes: 30,
    cuisine: profile.cuisine,
    diets: [...profile.diets],
    excluded_allergens: [...profile.excluded_allergens],
    equipment: [...profile.equipment],
    aversions: [...profile.aversions],
    allow_missing_ingredients: false,
    budget: profile.budget ? { ...profile.budget } : null,
    language: profile.language,
  };
}

// La saisie manuelle actuelle fournit uniquement un nom et un identifiant local.
export function buildSuggestionRequest(
  ingredients: readonly { name: string }[],
  meal: MealPreferences,
): SuggestionRequest {
  if (!ingredients.length || ingredients.length > 100) {
    throw new Error("Choisis entre 1 et 100 ingrédients.");
  }
  if (!Number.isInteger(meal.servings) || meal.servings < 1 || meal.servings > 20) {
    throw new Error("Choisis entre 1 et 20 personnes.");
  }
  if (!mealDurations.includes(meal.max_duration_minutes)) {
    throw new Error("Choisis une durée disponible.");
  }
  const budget = meal.allow_missing_ingredients ? meal.budget : null;
  if (budget && (!Number.isFinite(budget.min_mad) || !Number.isFinite(budget.max_mad) ||
      budget.min_mad < 0 || budget.max_mad < budget.min_mad)) {
    throw new Error("Vérifie le budget des achats complémentaires.");
  }
  return {
    ingredients: ingredients.map(item => {
      const name = item.name.trim();
      if (!name || Array.from(name).length > 120) {
        throw new Error("Chaque ingrédient doit avoir un nom de 1 à 120 caractères.");
      }
      return { name, id: null, quantity: null, unit: null, expiry_date: null };
    }),
    cuisine: meal.cuisine,
    servings: meal.servings,
    max_duration_minutes: meal.max_duration_minutes,
    language: meal.language,
    diets: [...new Set(meal.diets)],
    excluded_allergens: [...new Set(meal.excluded_allergens)],
    equipment: [...new Set(meal.equipment)],
    aversions: [...new Set(meal.aversions.map(s => s.trim()).filter(Boolean))],
    allow_missing_ingredients: meal.allow_missing_ingredients,
    budget: budget ? { ...budget } : null,
    limit: 3,
    exclude_recipe_ids: [],
  };
}
