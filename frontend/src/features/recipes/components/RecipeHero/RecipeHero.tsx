import { useState } from "react";

import { ArrowLeft, Utensils } from "lucide-react";

import "./RecipeHero.css";

interface RecipeHeroProps {
  title: string;
  imageUrl?: string;
  onBack: () => void;
}

export function RecipeHero({ title, imageUrl, onBack }: RecipeHeroProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  const hasImage = Boolean(imageUrl) && failedImage !== imageUrl;

  return (
    <div className="recipe-hero">
      {hasImage ? (
        <img
          src={imageUrl}
          alt={title}
          className="recipe-hero__image"
          onError={() => setFailedImage(imageUrl ?? null)}
        />
      ) : (
        <div className="recipe-hero__placeholder">
          <div className="recipe-hero__placeholder-circle">
            <Utensils size={42} strokeWidth={1.3} />
          </div>
        </div>
      )}

      <button
        type="button"
        className="recipe-hero__back"
        aria-label="Retour"
        onClick={onBack}
      >
        <ArrowLeft size={21} />
      </button>
    </div>
  );
}
