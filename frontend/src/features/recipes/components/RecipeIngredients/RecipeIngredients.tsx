import { CookingPot } from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

import type { ApiRecipe } from "../../../../api/recipes.api";

import "./RecipeIngredients.css";

type RecipeIngredient = ApiRecipe["ingredients"][number];

interface RecipeIngredientsProps {
  ingredients: RecipeIngredient[];
  servings: number;
}

const unitLabels: Record<string, string> = {
  g: "g",
  kg: "kg",
  ml: "ml",
  l: "L",
  tsp: "c. à café",
  tbsp: "c. à soupe",
};

const quantityFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

function formatQuantity(
  ingredient: RecipeIngredient,
  servings: number,
): string {
  const quantity = ingredient.quantity_per_serving * servings;

  const formatted = quantityFormatter.format(quantity);

  if (ingredient.unit === "piece") {
    return `${formatted} ${quantity > 1 ? "pièces" : "pièce"}`;
  }

  const unit = unitLabels[ingredient.unit] ?? ingredient.unit;

  return `${formatted} ${unit}`;
}

function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function RecipeIngredients({
  ingredients,
  servings,
}: RecipeIngredientsProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      className="recipe-ingredients"
      aria-labelledby="recipe-ingredients-title"
    >
      <div className="recipe-ingredients__header">
        <h2 id="recipe-ingredients-title">Ingrédients</h2>

        <span className="recipe-ingredients__count">
          {ingredients.length} ingrédient
          {ingredients.length > 1 ? "s" : ""}
        </span>
      </div>

      <ul className="recipe-ingredients__list">
        {ingredients.map((ingredient, index) => (
          <li
            key={`${ingredient.id ?? ingredient.name}-${index}`}
            className="recipe-ingredients__item"
          >
            <div className="recipe-ingredients__icon">
              <CookingPot size={18} strokeWidth={1.5} aria-hidden="true" />
            </div>

            <div className="recipe-ingredients__name">
              <strong>{capitalize(ingredient.name)}</strong>

              {ingredient.is_optional && <span>Facultatif</span>}
            </div>

            <motion.span
              key={servings}
              className="recipe-ingredients__quantity"
              initial={reduceMotion ? false : { opacity: 0.4, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.18,
                ease: "easeOut",
              }}
            >
              {formatQuantity(ingredient, servings)}
            </motion.span>
          </li>
        ))}
      </ul>
    </section>
  );
}
