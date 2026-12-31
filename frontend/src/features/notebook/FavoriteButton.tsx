import { useCallback, useState } from "react";
import { Bookmark, LoaderCircle, RefreshCw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { getRecipe, type ApiRecipe } from "../../api/recipes.api";
import { isFavorite, removeFavorite, setFavorite } from "../../storage/notebook";
import { useNotebookQuery } from "./useNotebookQuery";
import "./notebook.css";

type Props = {
  recipe: ApiRecipe | Pick<ApiRecipe, "id" | "title">;
  compact?: boolean;
};

export function FavoriteButton({ recipe, compact = false }: Props) {
  const query = useCallback(() => isFavorite(recipe.id), [recipe.id]);
  const { result, retry } = useNotebookQuery(query);
  const reduced = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const saved = result.status === "ready" && result.data;
  const unavailable = result.status === "error";
  const waiting = busy || result.status === "loading";
  const label = unavailable ? "Réessayer de lire les favoris"
    : saved ? "Retirer des favoris" : "Ajouter aux favoris";

  async function change() {
    if (waiting) return;
    if (unavailable) {
      retry();
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      if (saved) {
        await removeFavorite(recipe.id);
      } else {
        const full = "steps" in recipe ? recipe : await getRecipe(recipe.id);
        await setFavorite(full, true);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={compact ? "book-action book-action--corner" : "book-action"}>
      <motion.button type="button" className="book-mark"
        aria-label={label + " · " + recipe.title} title={label}
        aria-pressed={saved} aria-busy={waiting} disabled={waiting}
        whileTap={reduced ? undefined : { scale: 0.94 }} onClick={change}>
        {waiting ? <LoaderCircle size={19} aria-hidden="true" /> :
          unavailable ? <RefreshCw size={19} aria-hidden="true" /> :
          <Bookmark size={19} fill={saved ? "currentColor" : "none"} aria-hidden="true" />}
        {!compact && label}
      </motion.button>
      {(failed || unavailable) && (
        <span role="alert" className="book-error">
          {unavailable ? "Favoris indisponibles" : "Échec. Réessaie."}
        </span>
      )}
    </div>
  );
}
