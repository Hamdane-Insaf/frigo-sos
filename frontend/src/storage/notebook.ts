import Dexie, { type Table } from "dexie";
import type { ApiRecipe } from "../api/recipes.api";

interface Favorite {
  recipe_id: string;
  recipe: ApiRecipe;
  saved_at: string;
  is_favorite: boolean;
}

interface CookingEntry {
  entry_id: string;
  recipe: ApiRecipe;
  cooked_at: string;
  servings: number;
}

export const db = new Dexie("frigo-sos-notebook");
db.version(1).stores({
  saved_recipes: "recipe_id, saved_at",
  history: "entry_id, cooked_at",
});

db.version(2).stores({ profile: "id" });

const favorites: Table<Favorite, string> = db.table("saved_recipes");
const history: Table<CookingEntry, string> = db.table("history");

export async function readNotebook() {
  const [saved, cooked] = await Promise.all([
    favorites.orderBy("saved_at").reverse().toArray(),
    history.orderBy("cooked_at").reverse().toArray(),
  ]);
  return { saved, cooked };
}

export async function isFavorite(id: string) {
  return Boolean(await favorites.get(id));
}

export function removeFavorite(id: string) {
  return favorites.delete(id);
}

export async function setFavorite(recipe: ApiRecipe, enabled: boolean) {
  if (!enabled) return removeFavorite(recipe.id);
  await favorites.put({
    recipe_id: recipe.id, recipe, saved_at: new Date().toISOString(), is_favorite: true,
  });
}

export function saveCooking(entry: CookingEntry) {
  return history.put(entry);
}

export async function readEntry(kind: string, id: string) {
  if (kind === "historique") return history.get(id);
  if (kind === "favoris") return favorites.get(id);
  return undefined;
}
