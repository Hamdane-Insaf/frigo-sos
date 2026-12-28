import morocco from "../../assets/home/cuisines/morocco.webp";
import italy from "../../assets/home/cuisines/italy.webp";
import japan from "../../assets/home/cuisines/japan.webp";
import spain from "../../assets/home/cuisines/spain.webp";
import france from "../../assets/home/cuisines/france.webp";
import lebanon from "../../assets/home/cuisines/lebanon.webp";

import type { CuisineCode } from "../../api/recipes.api";

import type { RecipePreview } from "../../types/recipe";

interface CuisineCategory {
  id: CuisineCode;
  name: string;
  image: string;
}

export const cuisines: CuisineCategory[] = [
  {
    id: "moroccan",
    name: "Marocaine",
    image: morocco,
  },
  {
    id: "italian",
    name: "Italienne",
    image: italy,
  },
  {
    id: "asian",
    name: "Asiatique",
    image: japan,
  },
  {
    id: "spanish",
    name: "Espagnole",
    image: spain,
  },
  {
    id: "french",
    name: "Française",
    image: france,
  },
  {
    id: "lebanese",
    name: "Libanaise",
    image: lebanon,
  },
];

export function getRecipeIdeas(
  recipes: RecipePreview[],
  excludedIds: string[] = [],
): RecipePreview[] {
  const preferred = recipes.filter(
    (recipe) => !excludedIds.includes(recipe.id),
  );

  const remaining = recipes.filter(
    (recipe) => excludedIds.includes(recipe.id),
  );

  const selection: RecipePreview[] = [];

  for (const pool of [preferred, remaining]) {
    while (selection.length < 2 && pool.length > 0) {
      const index = Math.floor(Math.random() * pool.length);

      const [recipe] = pool.splice(index, 1);

      if (recipe) {
        selection.push(recipe);
      }
    }
  }

  return selection;
}
