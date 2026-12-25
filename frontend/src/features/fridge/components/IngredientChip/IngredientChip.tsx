import { Pencil, X } from "lucide-react";

import type { Ingredient } from "../../types/fridge.types";

import "./IngredientChip.css";

interface IngredientChipProps {
  ingredient: Ingredient;
  onEdit: (ingredient: Ingredient) => void;
  onRemove: (id: string) => void;
}

export function IngredientChip({
  ingredient,
  onEdit,
  onRemove,
}: IngredientChipProps) {
  return (
    <div className="ingredient-chip">
      <span className="ingredient-chip__name">{ingredient.name}</span>

      <button
        type="button"
        className="ingredient-chip__action"
        aria-label={`Modifier ${ingredient.name}`}
        onClick={() => onEdit(ingredient)}
      >
        <Pencil size={14} />
      </button>

      <button
        type="button"
        className="ingredient-chip__action ingredient-chip__remove"
        aria-label={`Supprimer ${ingredient.name}`}
        onClick={() => onRemove(ingredient.id)}
      >
        <X size={16} />
      </button>
    </div>
  );
}
