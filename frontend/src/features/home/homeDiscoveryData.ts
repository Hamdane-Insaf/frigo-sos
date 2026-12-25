
import morocco from "../../assets/home/cuisines/morocco.webp";
import italy from "../../assets/home/cuisines/italy.webp";
import japan from "../../assets/home/cuisines/japan.webp";
import type { RecipePreview } from "../../types/recipe";

export const cuisines = [
  {
    id: "marocaine",
    name: "Marocaine",
    image: morocco,
  },
  {
    id: "italienne",
    name: "Italienne",
    image: italy,
  },
  {
    id: "japonaise",
    name: "Japonaise",
    image: japan,
  },
] as const;

export type RecipeIdea = RecipePreview;

// Temporary local suggestions.
// Will be replaced by the recipe service.

const recipeIdeas: RecipeIdea[] = [
  {
    id: "1",
    title: "Chakchouka",
    cuisine: "Maghrébine",
  },
  {
    id: "2",
    title: "Pâtes aux champignons",
    cuisine: "Italienne",
  },
  {
    id: "3",
    title: "Riz sauté aux légumes",
    cuisine: "Inspirée de l'Asie",
  },
  {
    id: "4",
    title: "Tajine de légumes",
    cuisine: "Marocaine",
  },
  {
    id: "5",
    title: "Risotto aux champignons",
    cuisine: "Italienne",
  },
  {
    id: "6",
    title: "Okonomiyaki",
    cuisine: "Japonaise",
  },
];

export function getRecipeIdeas(
  excludedIds: string[] = [],
): RecipeIdea[] {
  const pool = recipeIdeas.filter(
    (recipe) => !excludedIds.includes(recipe.id),
  );

  const selection: RecipeIdea[] = [];

  while (selection.length < 2 && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    const [recipe] = pool.splice(index, 1);

    if (recipe) {
      selection.push(recipe);
    }
  }

  return selection;
}
