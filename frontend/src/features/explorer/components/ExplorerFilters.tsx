import { Search, Clock, ChefHat, X } from "lucide-react";

import { Input } from "../../../components/ui/Input";

import type { CuisineCode, DifficultyCode } from "../../../api/recipes.api";

import { cuisineLabels } from "../../recipes/recipeMappers";

import "./ExplorerFilters.css";

interface ExplorerFiltersProps {
  query: string;
  cuisine?: CuisineCode;
  difficulty?: DifficultyCode;
  maxDurationMinutes?: number;
  onQueryChange: (query: string) => void;
  onCuisineChange: (cuisine?: CuisineCode) => void;
  onDifficultyChange: (difficulty?: DifficultyCode) => void;
  onDurationChange: (duration?: number) => void;
  onReset: () => void;
}

const cuisineOptions = Object.entries(cuisineLabels) as [CuisineCode, string][];

export function ExplorerFilters({
  query,
  cuisine,
  difficulty,
  maxDurationMinutes,
  onQueryChange,
  onCuisineChange,
  onDifficultyChange,
  onDurationChange,
  onReset,
}: ExplorerFiltersProps) {
  const hasFilters = Boolean(
    query.trim() || cuisine || difficulty || maxDurationMinutes,
  );

  return (
    <section
      className="explorer-filters"
      aria-label="Recherche et filtres des recettes"
    >
      <Input
        type="search"
        aria-label="Rechercher une recette"
        placeholder="Rechercher une recette..."
        value={query}
        maxLength={120}
        leftIcon={<Search size={20} />}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <div
        className="explorer-filters__cuisines"
        aria-label="Filtrer par cuisine"
      >
        <button
          type="button"
          className="explorer-filters__chip"
          aria-pressed={!cuisine}
          onClick={() => onCuisineChange(undefined)}
        >
          Tout
        </button>

        {cuisineOptions.map(([code, label]) => (
          <button
            key={code}
            type="button"
            className="explorer-filters__chip"
            aria-pressed={cuisine === code}
            onClick={() => onCuisineChange(code)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="explorer-filters__selects">
        <label className="explorer-filters__select">
          <Clock size={17} aria-hidden="true" />

          <select
            aria-label="Durée maximale"
            value={maxDurationMinutes ?? ""}
            onChange={(event) =>
              onDurationChange(
                event.target.value ? Number(event.target.value) : undefined,
              )
            }
          >
            <option value="">Durée</option>
            <option value="15">15 min max</option>
            <option value="30">30 min max</option>
            <option value="45">45 min max</option>
            <option value="60">60 min max</option>
            <option value="90">90 min max</option>
          </select>
        </label>

        <label className="explorer-filters__select">
          <ChefHat size={17} aria-hidden="true" />

          <select
            aria-label="Difficulté"
            value={difficulty ?? ""}
            onChange={(event) =>
              onDifficultyChange(
                (event.target.value || undefined) as DifficultyCode | undefined,
              )
            }
          >
            <option value="">Difficulté</option>
            <option value="easy">Facile</option>
            <option value="medium">Moyenne</option>
            <option value="hard">Difficile</option>
          </select>
        </label>
      </div>

      {hasFilters && (
        <button
          type="button"
          className="explorer-filters__reset"
          onClick={onReset}
        >
          <X size={15} aria-hidden="true" />
          Réinitialiser les filtres
        </button>
      )}
    </section>
  );
}
