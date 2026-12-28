import { apiRequest } from "./client";

import type { components } from "./generated/schema";

export type ApiRecipe = components["schemas"]["Recipe"];

export type CuisineCode = components["schemas"]["Cuisine"];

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