import { useState } from "react";
import { Link } from "react-router-dom";

import { ArrowUpRight, Shuffle } from "lucide-react";

import { RecipeCard } from "../../../components/shared/RecipeCard";
import { getRecipeIdeas } from "../homeDiscoveryData";

import "./HomeDiscovery.css";

export function RecipeIdeas() {
  const [ideas, setIdeas] = useState(() => getRecipeIdeas());

  const refreshIdeas = () => {
    setIdeas(getRecipeIdeas(ideas.map((idea) => idea.id)));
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
          onClick={refreshIdeas}
        >
          <Shuffle size={18} aria-hidden="true" />
        </button>

        <Link to="/explorer" className="home-discovery__link">
          Tout voir
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="recipe-ideas__grid" aria-live="polite">
        {ideas.map((idea) => (
          <RecipeCard
            key={idea.id}
            recipe={idea}
            to={`/explorer?q=${encodeURIComponent(idea.title)}`}
          />
        ))}
      </div>
    </section>
  );
}
