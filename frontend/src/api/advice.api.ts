import { apiRequest } from "./client";

import type { components } from "./generated/schema";

export type DailyAdvice = components["schemas"]["Advice"];

type Language = components["schemas"]["Language"];

export function getDailyAdvice(
  language: Language = "fr",
  signal?: AbortSignal,
): Promise<DailyAdvice> {
  const params = new URLSearchParams({
    langue: language,
  });

  return apiRequest<DailyAdvice>(
    `/conseil-du-jour?${params.toString()}`,
    { signal },
  );
}