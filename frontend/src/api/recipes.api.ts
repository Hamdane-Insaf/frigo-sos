import { apiRequest } from "./client";

import type { components } from "./generated/schema";

export type ApiRecipe = components["schemas"]["Recipe"];

export type RecipePage = components["schemas"]["RecipePage"];

export type CuisineCode = components["schemas"]["Cuisine"];

export type DifficultyCode = components["schemas"]["Difficulty"];

type Language = components["schemas"]["Language"];

interface DiscoverRecipesOptions {
  language?: Language;
  limit?: number;
  cuisine?: CuisineCode;
  signal?: AbortSignal;
}

export function discoverRecipes({
  language = "fr",
  limit = 8,
  cuisine,
  signal,
}: DiscoverRecipesOptions = {}): Promise<ApiRecipe[]> {
  const params = new URLSearchParams({
    langue: language,
    limit: String(limit),
  });

  if (cuisine) {
    params.set("cuisine", cuisine);
  }

  return apiRequest<ApiRecipe[]>(
    `/recipes/discover?${params.toString()}`,
    { signal },
  );
}

interface ListRecipesOptions {
  language?: Language;
  query?: string;
  cuisine?: CuisineCode;
  difficulty?: DifficultyCode;
  maxDurationMinutes?: number;
  page?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export function listRecipes({
  language = "fr",
  query,
  cuisine,
  difficulty,
  maxDurationMinutes,
  page = 1,
  pageSize = 12,
  signal,
}: ListRecipesOptions = {}): Promise<RecipePage> {
  const params = new URLSearchParams({
    langue: language,
    page: String(page),
    page_size: String(pageSize),
  });

  if (query?.trim()) {
    params.set("q", query.trim());
  }

  if (cuisine) {
    params.set("cuisine", cuisine);
  }

  if (difficulty) {
    params.set("difficulty", difficulty);
  }

  if (maxDurationMinutes !== undefined) {
    params.set(
      "max_duration_minutes",
      String(maxDurationMinutes),
    );
  }

  return apiRequest<RecipePage>(
    `/recipes?${params.toString()}`,
    { signal },
  );
}

export function getRecipe(
  recipeId: string,
  language: Language = "fr",
  signal?: AbortSignal,
): Promise<ApiRecipe> {
  const params = new URLSearchParams({
    langue: language,
  });

  return apiRequest<ApiRecipe>(
    `/recipes/${encodeURIComponent(recipeId)}?${params.toString()}`,
    { signal },
  );
}