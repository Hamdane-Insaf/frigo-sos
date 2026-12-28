import { API_BASE_URL } from "../../api/client";

import type {
  ApiRecipe,
  CuisineCode,
} from "../../api/recipes.api";

import type { RecipePreview } from "../../types/recipe";

export const cuisineLabels: Record<CuisineCode, string> = {
  moroccan: "Marocaine",
  spanish: "Espagnole",
  italian: "Italienne",
  french: "Française",
  asian: "Asiatique",
  lebanese: "Libanaise",
  other: "Autre",
};

function resolveRecipeImage(
  imageUrl: string | null,
): string | undefined {
  if (!imageUrl) {
    return undefined;
  }

  try {
    const apiUrl = new URL(
      API_BASE_URL,
      window.location.origin,
    );

    const image = new URL(imageUrl, `${apiUrl.origin}/`);

    if (
      image.protocol !== "http:" &&
      image.protocol !== "https:"
    ) {
      return undefined;
    }

    return image.href;
  } catch {
    return undefined;
  }
}

export function toRecipePreview(
  recipe: ApiRecipe,
): RecipePreview {
  const imageUrl = resolveRecipeImage(recipe.image_url);

  return {
    id: recipe.id,
    title: recipe.title,
    cuisine: cuisineLabels[recipe.cuisine],
    durationMinutes: recipe.duration_minutes,
    difficulty: recipe.difficulty,
    ...(imageUrl ? { imageUrl } : {}),
  };
}