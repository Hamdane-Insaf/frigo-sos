import { apiRequest } from "./client";

import type { components } from "./generated/schema";

export type CuisineItem = components["schemas"]["CuisineItem"];

type Language = components["schemas"]["Language"];

export function getCuisines(
  language: Language = "fr",
  signal?: AbortSignal,
): Promise<CuisineItem[]> {
  const params = new URLSearchParams({
    langue: language,
  });

  return apiRequest<CuisineItem[]>(
    `/cuisines?${params.toString()}`,
    { signal },
  );
}