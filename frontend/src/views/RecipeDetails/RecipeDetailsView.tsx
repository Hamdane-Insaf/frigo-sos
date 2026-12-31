import { FavoriteButton } from "../../features/notebook/FavoriteButton";
import { useState } from "react";
import { CookingMode } from "../../features/cooking/CookingMode";

import { useParams, useNavigate, useLocation } from "react-router-dom";

import { motion, useReducedMotion } from "motion/react";

import { ArrowRight, ArrowLeft, AlertCircle, LoaderCircle } from "lucide-react";

import { Button } from "../../components/ui/Button";

import type { ApiRecipe } from "../../api/recipes.api";

import {
  cuisineLabels,
  toRecipePreview,
} from "../../features/recipes/recipeMappers";

import { RecipeHero } from "../../features/recipes/components/RecipeHero";
import { RecipeMetadata } from "../../features/recipes/components/RecipeMetadata";
import { RecipeIngredients } from "../../features/recipes/components/RecipeIngredients";

import { useRecipeDetails } from "../../features/recipes/hooks/useRecipeDetails";

import "./RecipeDetailsView.css";

const allergenLabels: Record<string, string> = {
  egg: "Œufs",
  milk: "Lait",
  gluten: "Gluten",
  fish: "Poisson",
  peanuts: "Arachides",
  soy: "Soja",
  nuts: "Fruits à coque",
  sesame: "Sésame",
  mustard: "Moutarde",
  celery: "Céleri",
  crustaceans: "Crustacés",
  molluscs: "Mollusques",
  lupin: "Lupin",
  sulphites: "Sulfites",
};

interface RecipeContentProps {
  initialServings?: number;
  recipe: ApiRecipe;
  onBack: () => void;
}

export function RecipeContent({ recipe, onBack, initialServings }: RecipeContentProps) {
  const [servings, setServings] = useState(initialServings ?? recipe.servings);

  const [cooking, setCooking] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  const reduceMotion = useReducedMotion();

  const preview = toRecipePreview(recipe);

  const orderedSteps = [...recipe.steps].sort(
    (first, second) => first.position - second.position,
  );

  return (
    <div className="recipe-details">
      <div className="book-image">
        <RecipeHero
          title={recipe.title}
          imageUrl={preview.imageUrl}
          onBack={onBack}
        />
        <FavoriteButton recipe={recipe} compact />
      </div>

      <motion.article
        className="recipe-details__sheet"
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.35,
          ease: "easeOut",
        }}
      >
        <div className="recipe-details__handle" aria-hidden="true" />

        <header className="recipe-details__header">
          <span className="recipe-details__cuisine">
            Cuisine {cuisineLabels[recipe.cuisine].toLowerCase()}
          </span>

          <h1>{recipe.title}</h1>

          <p>{recipe.description}</p>
        </header>

        <RecipeMetadata
          durationMinutes={recipe.duration_minutes}
          difficulty={recipe.difficulty}
          servings={servings}
          onServingsChange={setServings}
        />

        <RecipeIngredients
          ingredients={recipe.ingredients}
          servings={servings}
        />

        {(recipe.allergens.length > 0 ||
          !recipe.allergen_information_complete ||
          recipe.safety_warning) && (
          <aside className="recipe-details__notice">
            <AlertCircle size={19} aria-hidden="true" />

            <div>
              {recipe.allergens.length > 0 && (
                <p>
                  <strong>Allergènes : </strong>

                  {recipe.allergens
                    .map((allergen) => allergenLabels[allergen] ?? allergen)
                    .join(", ")}
                </p>
              )}

              {!recipe.allergen_information_complete && (
                <p>
                  Les informations sur les allergènes peuvent être incomplètes.
                </p>
              )}

              {recipe.safety_warning && <p>{recipe.safety_warning}</p>}
            </div>
          </aside>
        )}

        {orderedSteps.length > 0 && (
          <div>
            <Button
              fullWidth
              rightIcon={<ArrowRight size={18} />}
              onClick={() => setCooking(true)}
            >
              Aux fourneaux !
            </Button>
            <Button
              fullWidth
              variant="ghost"
              aria-expanded={showSteps}
              onClick={() => setShowSteps(!showSteps)}
            >
              {showSteps ? "Masquer les étapes" : "Voir toutes les étapes"}
            </Button>
          </div>
        )}

        {cooking && (
          <CookingMode
            recipe={recipe}
            servings={servings}
            onExit={() => setCooking(false)}
          />
        )}

        {showSteps && (
          <motion.section
            className="recipe-details__preparation"
            aria-labelledby="recipe-preparation-title"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
              ease: "easeOut",
            }}
          >
            <h2 id="recipe-preparation-title">Préparation</h2>

            <ol>
              {orderedSteps.map((step) => (
                <motion.li
                  key={step.position}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                    delay: reduceMotion
                      ? 0
                      : Math.min(Math.max(step.position - 1, 0) * 0.07, 0.4),
                  }}
                >
                  <span className="recipe-details__step-number">
                    {step.position}
                  </span>

                  <div>
                    <p>{step.instruction}</p>

                    {step.duration_minutes !== null && (
                      <small>{step.duration_minutes} min</small>
                    )}

                    {step.temperature_celsius !== null && (
                      <small>{step.temperature_celsius} °C</small>
                    )}
                  </div>
                </motion.li>
              ))}
            </ol>

            {recipe.plating_tips && (
              <aside className="recipe-details__plating">
                <div className="recipe-details__mascot">
                  <img src="/icons/pwa-192x192.png" alt="" />
                </div>

                <div className="recipe-details__plating-content">
                  <h3>Le conseil du chef</h3>

                  <p>{recipe.plating_tips}</p>
                </div>
              </aside>
            )}
          </motion.section>
        )}
      </motion.article>
    </div>
  );
}

export function RecipeDetailsView() {
  const { recipeId = "" } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const { state, retry } = useRecipeDetails(recipeId);

  const handleBack = () => {
    if (location.key !== "default") {
      navigate(-1);
    } else {
      navigate("/explorer", { replace: true });
    }
  };

  if (state.status === "loading") {
    return (
      <div className="recipe-details__state" role="status">
        <LoaderCircle size={30} className="recipe-details__spinner" />

        <p>Chargement de la recette...</p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="recipe-details__state">
        <AlertCircle size={32} />

        <h2>Recette indisponible</h2>

        <p>
          Impossible de charger cette recette. Réessaie dans quelques instants.
        </p>

        <Button onClick={retry}>Réessayer</Button>

        <Button
          variant="ghost"
          leftIcon={<ArrowLeft size={18} />}
          onClick={handleBack}
        >
          Retour
        </Button>
      </div>
    );
  }

  return (
    <RecipeContent
      key={state.recipe.id}
      recipe={state.recipe}
      onBack={handleBack}
    />
  );
}
