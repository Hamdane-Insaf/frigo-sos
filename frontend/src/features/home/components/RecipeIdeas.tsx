import { FavoriteButton } from "../../notebook/FavoriteButton";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ArrowUpRight, Shuffle } from "lucide-react";

import { RecipeCard } from "../../../components/shared/RecipeCard";

import { discoverRecipes } from "../../../api/recipes.api";

import { toRecipePreview } from "../../recipes/recipeMappers";

import type { RecipePreview } from "../../../types/recipe";

import { getRecipeIdeas } from "../homeDiscoveryData";

import "./HomeDiscovery.css";

type LoadingState = "loading" | "ready" | "error";

export function RecipeIdeas() {
  const [recipes, setRecipes] = useState<RecipePreview[]>([]);
  const [ideas, setIdeas] = useState<RecipePreview[]>([]);

  const [status, setStatus] = useState<LoadingState>("loading");

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    discoverRecipes({
      language: "fr",
      limit: 8,
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;

        const previews = data.map(toRecipePreview);

        setRecipes(previews);
        setIdeas(getRecipeIdeas(previews));
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      });

    return () => controller.abort();
  }, [attempt]);

  const refreshIdeas = () => {
    setIdeas(
      getRecipeIdeas(
        recipes,
        ideas.map((idea) => idea.id),
      ),
    );
  };

  const retry = () => {
    setStatus("loading");
    setAttempt((current) => current + 1);
  };

  return (
    <section className="home-discovery" aria-labelledby="recipe-ideas-title">
      <h2 id="recipe-ideas-title" className="home-discovery__title">
        À découvrir
      </h2>

      <div className="home-discovery__header">
        <button
          type="button"
          className="recipe-ideas__shuffle"
          aria-label="Afficher d'autres recettes"
          disabled={status !== "ready" || recipes.length <= 2}
          onClick={refreshIdeas}
        >
          <Shuffle size={18} aria-hidden="true" />
        </button>

        <Link to="/explorer" className="home-discovery__link">
          Tout voir
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div
        className="recipe-ideas__grid"
        aria-live="polite"
        aria-busy={status === "loading"}
      >
        {status === "loading" && (
          <p className="recipe-ideas__status">
            Le chef sélectionne des recettes...
          </p>
        )}

        {status === "error" && (
          <div className="recipe-ideas__status">
            <p>Les recettes sont momentanément indisponibles.</p>

            <button
              type="button"
              className="recipe-ideas__retry"
              onClick={retry}
            >
              Réessayer
            </button>
          </div>
        )}

        {status === "ready" && ideas.length === 0 && (
          <p className="recipe-ideas__status">
            Aucune recette à découvrir pour le moment.
          </p>
        )}

        {status === "ready" &&
          ideas.map((idea) => (
            <div className="book-home-card" key={idea.id}>
              <RecipeCard
                recipe={idea}
                to={`/recettes/${idea.id}`}
              />
              <FavoriteButton recipe={idea} compact />
            </div>
          ))}
      </div>
    </section>
  );
}
