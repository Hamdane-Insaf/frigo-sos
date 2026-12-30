import { useEffect, useState } from "react";

import {
  getRecipe,
  type ApiRecipe,
} from "../../../api/recipes.api";

type RecipeDetailsState =
  | { status: "loading" }
  | { status: "ready"; recipe: ApiRecipe }
  | { status: "error" };

interface RecipeResult {
  key: string;
  state: RecipeDetailsState;
}

export function useRecipeDetails(recipeId: string) {
  const [attempt, setAttempt] = useState(0);

  const [result, setResult] =
    useState<RecipeResult | null>(null);

  const key = `${recipeId}:${attempt}`;

  useEffect(() => {
    if (!recipeId) {
      return;
    }

    const controller = new AbortController();

    getRecipe(recipeId, "fr", controller.signal)
      .then((recipe) => {
        if (!controller.signal.aborted) {
          setResult({
            key,
            state: {
              status: "ready",
              recipe,
            },
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({
            key,
            state: {
              status: "error",
            },
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [recipeId, key]);

  const state: RecipeDetailsState = !recipeId
    ? { status: "error" }
    : result?.key === key
      ? result.state
      : { status: "loading" };

  const retry = () => {
    setAttempt((previous) => previous + 1);
  };

  return {
    state,
    retry,
  };
}