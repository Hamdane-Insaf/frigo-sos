import { useEffect, useState } from "react";

import { listRecipes } from "../../../api/recipes.api";

import type {
  CuisineCode,
  DifficultyCode,
  RecipePage,
} from "../../../api/recipes.api";

interface RecipeSearchOptions {
  query: string;
  cuisine?: CuisineCode;
  difficulty?: DifficultyCode;
  maxDurationMinutes?: number;
  page: number;
  pageSize: number;
}

type SearchResult =
  | {
      key: string;
      status: "ready";
      data: RecipePage;
    }
  | {
      key: string;
      status: "error";
    };

export function useRecipeSearch({
  query,
  cuisine,
  difficulty,
  maxDurationMinutes,
  page,
  pageSize,
}: RecipeSearchOptions) {
  const [result, setResult] =
    useState<SearchResult | null>(null);

  const [attempt, setAttempt] = useState(0);

  const normalizedQuery = query.trim();

  const requestKey = JSON.stringify([
    normalizedQuery,
    cuisine,
    difficulty,
    maxDurationMinutes,
    page,
    pageSize,
    attempt,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      listRecipes({
        language: "fr",
        query: normalizedQuery,
        cuisine,
        difficulty,
        maxDurationMinutes,
        page,
        pageSize,
        signal: controller.signal,
      })
        .then((data) => {
          if (!controller.signal.aborted) {
            setResult({
              key: requestKey,
              status: "ready",
              data,
            });
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setResult({
              key: requestKey,
              status: "error",
            });
          }
        });
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [
    requestKey,
    normalizedQuery,
    cuisine,
    difficulty,
    maxDurationMinutes,
    page,
    pageSize,
  ]);

  const state =
    result?.key === requestKey
      ? result
      : { status: "loading" as const };

  const retry = () => {
    setAttempt((current) => current + 1);
  };

  return { state, retry };
}