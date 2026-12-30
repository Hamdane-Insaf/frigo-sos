import { Clock, ChefHat, Minus, Plus } from "lucide-react";

import type { DifficultyCode } from "../../../../api/recipes.api";

import "./RecipeMetadata.css";

interface RecipeMetadataProps {
  durationMinutes: number;
  difficulty: DifficultyCode;
  servings: number;
  onServingsChange: (servings: number) => void;
}

const difficultyLabels: Record<DifficultyCode, string> = {
  easy: "Facile",
  medium: "Moyenne",
  hard: "Difficile",
};

export function RecipeMetadata({
  durationMinutes,
  difficulty,
  servings,
  onServingsChange,
}: RecipeMetadataProps) {
  return (
    <div className="recipe-metadata">
      <div className="recipe-metadata__item">
        <Clock size={21} strokeWidth={1.6} />
        <strong>{durationMinutes} min</strong>
        <span>Durée</span>
      </div>

      <div className="recipe-metadata__item">
        <ChefHat size={23} strokeWidth={1.6} />
        <strong>{difficultyLabels[difficulty]}</strong>
        <span>Difficulté</span>
      </div>

      <div className="recipe-metadata__item">
        <div className="recipe-metadata__counter">
          <button
            type="button"
            aria-label="Diminuer le nombre de personnes"
            disabled={servings <= 1}
            onClick={() => onServingsChange(servings - 1)}
          >
            <Minus size={15} />
          </button>

          <strong aria-live="polite">{servings}</strong>

          <button
            type="button"
            aria-label="Augmenter le nombre de personnes"
            disabled={servings >= 20}
            onClick={() => onServingsChange(servings + 1)}
          >
            <Plus size={15} />
          </button>
        </div>

        <span>{servings === 1 ? "Personne" : "Personnes"}</span>
      </div>
    </div>
  );
}
