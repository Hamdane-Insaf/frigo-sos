
export type RecipeDifficulty = "easy" | "medium" | "hard";

export interface RecipePreview {
  id: string;
  title: string;
  cuisine: string;
  imageUrl?: string;
  durationMinutes?: number;
  difficulty?: RecipeDifficulty;
}
