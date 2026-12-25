import { Link } from "react-router-dom";

import { Bookmark, Clock, Utensils } from "lucide-react";

import type { RecipePreview } from "../../../types/recipe";

import "./RecipeCard.css";

interface RecipeCardProps {
  recipe: RecipePreview;
  to: string;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

const difficultyLabels = {
  easy: "Facile",
  medium: "Moyenne",
  hard: "Difficile",
};

export function RecipeCard({
  recipe,
  to,
  isSaved = false,
  onToggleSave,
}: RecipeCardProps) {
  return (
    <article className="recipe-card">
      <div className="recipe-card__media">
        <Link
          to={to}
          aria-label={recipe.title}
          className="recipe-card__image-link"
        >
          {recipe.imageUrl ? (
            <img
              src={recipe.imageUrl}
              alt=""
              loading="lazy"
              className="recipe-card__image"
            />
          ) : (
            <div className="recipe-card__placeholder">
              <Utensils size={28} aria-hidden="true" />
            </div>
          )}
        </Link>

        {onToggleSave && (
          <button
            type="button"
            className="recipe-card__bookmark"
            aria-label={isSaved ? "Retirer du carnet" : "Ajouter au carnet"}
            aria-pressed={isSaved}
            onClick={onToggleSave}
          >
            <Bookmark
              size={18}
              fill={isSaved ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className="recipe-card__content">
        <span className="recipe-card__cuisine">{recipe.cuisine}</span>

        <Link to={to} className="recipe-card__title">
          {recipe.title}
        </Link>

        {(recipe.durationMinutes !== undefined || recipe.difficulty) && (
          <div className="recipe-card__metadata">
            {recipe.durationMinutes !== undefined && (
              <span className="recipe-card__duration">
                <Clock size={14} aria-hidden="true" />
                {recipe.durationMinutes} min
              </span>
            )}

            {recipe.durationMinutes !== undefined && recipe.difficulty && (
              <span>·</span>
            )}

            {recipe.difficulty && (
              <span>{difficultyLabels[recipe.difficulty]}</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
