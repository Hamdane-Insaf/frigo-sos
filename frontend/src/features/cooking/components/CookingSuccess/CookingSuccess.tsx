import { useState, type Ref } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CircleCheck, Utensils } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ApiRecipe } from "../../../../api/recipes.api";
import { Button } from "../../../../components/ui/Button";
import { FavoriteButton } from "../../../notebook/FavoriteButton";
import { toRecipePreview } from "../../../recipes/recipeMappers";
import homemadeStamp from "../../../../assets/cooking/homemade-stamp.webp";
import "./CookingSuccess.css";

interface Props {
  recipe: ApiRecipe;
  servings: number;
  headingRef: Ref<HTMLHeadingElement>;
  record: "saving" | "saved" | "error";
  onRetry: () => void;
  onExit: () => void;
}


function Dish({ url }: { url: string | undefined }) {
  const reduced = useReducedMotion();
  const [broken, setBroken] = useState(false);
  return (
    <div className="served__art" aria-hidden="true">
      <motion.div className="served__plate"
        initial={reduced ? false : { scale: 0.93, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}>
        {url && !broken ? (
          <img src={url} alt="" onError={() => setBroken(true)} />
        ) : (
          <Utensils size={44} strokeWidth={1.35} />
        )}
      </motion.div>
      <motion.div className="served__stamp"
        initial={reduced ? false : { scale: 1.4, rotate: 9, opacity: 0 }}
        animate={{ scale: 1, rotate: -13, opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.19, duration: reduced ? 0 : 0.18 }}>
        <img src={homemadeStamp} alt="" width="1024" height="1024" />
      </motion.div>
      <motion.img className="served__chef" src="/icons/pwa-192x192.png" alt=""
        initial={reduced ? false : { scale: 0.8, y: 6 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 16 }} />
    </div>
  );
}

export function CookingSuccess({ recipe, servings, headingRef, record, onRetry, onExit }: Props) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const photo = toRecipePreview(recipe).imageUrl;

  return (
    <div className="served">
      <div className="served__top">
        <button type="button" className="cook__icon" onClick={onExit} aria-label="Revoir la fiche">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <span><CircleCheck size={16} aria-hidden="true" /> Service terminé</span>
      </div>

      <div className="served__body">
        <Dish key={photo ?? "empty"} url={photo} />
        <motion.div className="served__copy"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
          <h2 id="cook-title" ref={headingRef} tabIndex={-1}>Bravo, <em>Chef</em> !</h2>
          <p>Tu as préparé <strong>{recipe.title}</strong> pour {servings}{" "}
            {servings === 1 ? "personne" : "personnes"}.</p>
          {recipe.plating_tips?.trim() && <p className="served__tip">{recipe.plating_tips}</p>}
        </motion.div>
        <FavoriteButton recipe={recipe} />
        <div className="served__record" role="status">
          {record === "saving" && <small>Enregistrement en cours…</small>}
          {record === "saved" && (
            <button type="button" className="served__history"
              onClick={() => navigate("/carnet?onglet=historique")}>
              Voir dans mon carnet <ArrowRight size={18} aria-hidden="true" />
            </button>
          )}
          {record === "error" && (
            <>
              <p>Ta cuisson n’a pas pu être enregistrée.</p>
              <Button variant="secondary" onClick={onRetry}>Réessayer</Button>
            </>
          )}
        </div>
      </div>
      <Button fullWidth onClick={() => navigate("/")}>Retour à l’accueil</Button>
    </div>
  );
}
