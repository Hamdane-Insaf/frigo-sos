import { useSearchParams } from "react-router-dom";

import { ArrowLeft, ArrowRight, SearchX, WifiOff } from "lucide-react";

import { Button } from "../../components/ui/Button";
import { RecipeCard } from "../../components/shared/RecipeCard";

import { ExplorerFilters } from "../../features/explorer/components/ExplorerFilters";

import { useRecipeSearch } from "../../features/explorer/hooks/useRecipeSearch";

import {
  cuisineLabels,
  toRecipePreview,
} from "../../features/recipes/recipeMappers";

import type { CuisineCode, DifficultyCode } from "../../api/recipes.api";

import "./ExplorerView.css";

const PAGE_SIZE = 12;

const difficulties: DifficultyCode[] = ["easy", "medium", "hard"];

const durations = [15, 30, 45, 60, 90];

function parseCuisine(value: string | null): CuisineCode | undefined {
  if (value && Object.prototype.hasOwnProperty.call(cuisineLabels, value)) {
    return value as CuisineCode;
  }

  return undefined;
}

function parseDifficulty(value: string | null): DifficultyCode | undefined {
  if (value && difficulties.includes(value as DifficultyCode)) {
    return value as DifficultyCode;
  }

  return undefined;
}

export function ExplorerView() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = (searchParams.get("q") ?? "").slice(0, 120);

  const cuisine = parseCuisine(searchParams.get("cuisine"));

  const difficulty = parseDifficulty(searchParams.get("difficulty"));

  const duration = Number(searchParams.get("max_duration_minutes"));

  const maxDurationMinutes = durations.includes(duration)
    ? duration
    : undefined;

  const rawPage = Number(searchParams.get("page") ?? "1");

  const page = Number.isSafeInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const { state, retry } = useRecipeSearch({
    query,
    cuisine,
    difficulty,
    maxDurationMinutes,
    page,
    pageSize: PAGE_SIZE,
  });

  const updateParam = (name: string, value?: string, replace = false) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        if (value) {
          next.set(name, value);
        } else {
          next.delete(name);
        }

        if (name !== "page") {
          next.delete("page");
        }

        return next;
      },
      { replace },
    );
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const total = state.status === "ready" ? state.data.total : undefined;

  const totalPages = Math.ceil((total ?? 0) / PAGE_SIZE);

  return (
    <div className="explorer-view">
      <header className="explorer-view__header">
        <h1>Explorer</h1>
      </header>

      <ExplorerFilters
        query={query}
        cuisine={cuisine}
        difficulty={difficulty}
        maxDurationMinutes={maxDurationMinutes}
        onQueryChange={(value) => updateParam("q", value, true)}
        onCuisineChange={(value) => updateParam("cuisine", value)}
        onDifficultyChange={(value) => updateParam("difficulty", value)}
        onDurationChange={(value) =>
          updateParam("max_duration_minutes", value ? String(value) : undefined)
        }
        onReset={resetFilters}
      />

      <section
        className="explorer-view__results"
        aria-labelledby="explorer-results-title"
        aria-busy={state.status === "loading"}
      >
        <div className="explorer-view__results-header">
          <h2 id="explorer-results-title">Les recettes</h2>

          {total !== undefined && (
            <span aria-live="polite">
              {total} résultat{total > 1 ? "s" : ""}
            </span>
          )}
        </div>

        {state.status === "loading" && (
          <div
            className="explorer-view__skeleton-grid"
            role="status"
            aria-label="Chargement des recettes"
          >
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="explorer-view__skeleton"
                aria-hidden="true"
              />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div className="explorer-view__empty">
            <WifiOff size={36} strokeWidth={1.5} />

            <h3>Impossible de charger les recettes</h3>

            <p>Vérifie ta connexion et réessaie.</p>

            <Button variant="secondary" onClick={retry}>
              Réessayer
            </Button>
          </div>
        )}

        {state.status === "ready" && state.data.items.length === 0 && (
          <div className="explorer-view__empty">
            <SearchX size={36} strokeWidth={1.5} />

            <h3>Aucune recette trouvée</h3>

            <p>
              Essaie une autre recherche ou modifie tes filtres pour découvrir
              plus de recettes.
            </p>

            <Button variant="secondary" onClick={resetFilters}>
              Réinitialiser les filtres
            </Button>
          </div>
        )}

        {state.status === "ready" && state.data.items.length > 0 && (
          <div className="explorer-view__grid">
            {state.data.items.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={toRecipePreview(recipe)}
                to={`/recettes/${recipe.id}`}
              />
            ))}
          </div>
        )}

        {state.status === "ready" && totalPages > 1 && (
          <nav
            className="explorer-view__pagination"
            aria-label="Pagination des recettes"
          >
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft size={16} />}
              disabled={page <= 1}
              onClick={() => updateParam("page", String(page - 1))}
            >
              Précédent
            </Button>

            <span>
              {page} / {totalPages}
            </span>

            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ArrowRight size={16} />}
              disabled={page >= totalPages}
              onClick={() => updateParam("page", String(page + 1))}
            >
              Suivant
            </Button>
          </nav>
        )}
      </section>
    </div>
  );
}
