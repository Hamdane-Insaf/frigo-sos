export const diets = {
  vegetarian: "Végétarien", no_pork: "Sans porc", halal: "Halal",
  gluten_free: "Sans gluten", lactose_free: "Sans lactose", light: "Léger",
};

export const allergens = {
  gluten: "Gluten", crustaceans: "Crustacés", egg: "Œufs", fish: "Poisson",
  peanut: "Arachides", soy: "Soja", milk: "Lait", tree_nuts: "Fruits à coque",
  celery: "Céleri", mustard: "Moutarde", sesame: "Sésame", sulfites: "Sulfites",
  lupin: "Lupin", molluscs: "Mollusques",
};

export const equipment = {
  oven: "Four", microwave: "Micro-ondes", stovetop: "Plaques de cuisson", blender: "Mixeur",
};

export interface Profile {
  id: "local";
  firstName?: string;
  language: "fr";
  theme: "light";
  diets: (keyof typeof diets)[];
  excluded_allergens: (keyof typeof allergens)[];
  equipment: (keyof typeof equipment)[];
  aversions: string[];
  cuisine: import("../../api/recipes.api").CuisineCode | null;
  budget: { min_mad: number; max_mad: number } | null;
}

export function emptyProfile(): Profile {
  return {
    id: "local", language: "fr", theme: "light", cuisine: null, budget: null,
    diets: [], excluded_allergens: [], equipment: [], aversions: [],
  };
}

export function parseBudget(min: string, max: string): Profile["budget"] {
  if (!min.trim() && !max.trim()) return null;
  const low = Number(min.trim().replace(",", "."));
  const high = Number(max.trim().replace(",", "."));
  if (!max.trim() || !Number.isFinite(low) || !Number.isFinite(high) ||
      low < 0 || high < low) {
    throw new Error("Indique un maximum supérieur ou égal au minimum, ou laisse les deux champs vides.");
  }
  return { min_mad: low, max_mad: high };
}

export function parseAversions(input: string) {
  const values = input.split(/[,;\n]/).map(s => s.trim().toLocaleLowerCase("fr")).filter(Boolean);
  return [...new Set(values)];
}

export function summarize(labels: string[], fallback: string) {
  if (!labels.length) return fallback;
  return labels.slice(0, 2).join(" · ") + (labels.length > 2 ? " +" + (labels.length - 2) : "");
}

export function notebookStats(saved: number, entries: { recipe: { cuisine: string } }[]) {
  return [saved, entries.length, new Set(entries.map(item => item.recipe.cuisine)).size];
}
