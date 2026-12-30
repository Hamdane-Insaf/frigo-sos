import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { ChevronLeft, Camera, CheckCircle2 } from "lucide-react";

import { Button } from "../../components/ui/Button";

import { CameraCapture } from "../../features/fridge/components/CameraCapture";
import { PhotoPreview } from "../../features/fridge/components/PhotoPreview";
import { IngredientList } from "../../features/fridge/components/IngredientList";

import type { Ingredient } from "../../features/fridge/types/fridge.types";

import "./FridgeView.css";

const steps = ["Photo", "Ingrédients", "Préférences"];

export function FridgeView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [photo, setPhoto] = useState<File | null>(null);

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  const mode = searchParams.get("mode") ?? "scan";

  const isManual = mode === "manual";

  const isPreferences =
    isManual &&
    searchParams.get("step") === "preferences" &&
    ingredients.length > 0;

  const activeStep = isPreferences ? 3 : isManual ? 2 : 1;

  const title = isPreferences
    ? "Mes préférences"
    : isManual
      ? "Saisir mes ingrédients"
      : "Scanner mes ingrédients";

  const handleManualEntry = () => {
    navigate("/frigo?mode=manual");
  };

  const handleValidateIngredients = () => {
    if (ingredients.length === 0) return;

    navigate("/frigo?mode=manual&step=preferences");
  };

  const handleBack = () => {
    if (isPreferences) {
      navigate("/frigo?mode=manual");
      return;
    }

    if (isManual) {
      navigate(photo ? "/frigo?mode=scan" : "/");
      return;
    }

    if (photo) {
      setPhoto(null);
      return;
    }

    navigate("/");
  };

  return (
    <div className="fridge-view">
      <header className="fridge-view__header">
        <button
          type="button"
          className="fridge-view__back"
          aria-label="Retour"
          onClick={handleBack}
        >
          <ChevronLeft size={22} />
        </button>

        <p className="fridge-view__step-label">Étape {activeStep} sur 3</p>

        <h1>{title}</h1>

        <ol
          className="fridge-view__progress"
          aria-label="Progression du parcours"
        >
          {steps.map((step, index) => (
            <li
              key={step}
              className={
                index + 1 <= activeStep
                  ? "fridge-view__progress-item fridge-view__progress-item--active"
                  : "fridge-view__progress-item"
              }
              aria-current={index + 1 === activeStep ? "step" : undefined}
            >
              <span className="fridge-view__progress-bar" />
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </header>

      {isPreferences ? (
        <section className="fridge-view__confirmation">
          <CheckCircle2 size={32} strokeWidth={1.5} />

          <h2>Ingrédients confirmés !</h2>

          <p>
            {ingredients.length} ingrédient
            {ingredients.length > 1 ? "s" : ""} dans ta liste.
          </p>

          <p className="fridge-view__description">
            Les préférences culinaires seront disponibles à la prochaine étape
            du développement.
          </p>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigate("/frigo?mode=manual")}
          >
            Modifier mes ingrédients
          </Button>
        </section>
      ) : isManual ? (
        <>
          <IngredientList
            ingredients={ingredients}
            onChange={setIngredients}
            onValidate={handleValidateIngredients}
          />

          <Button
            variant="secondary"
            fullWidth
            leftIcon={<Camera size={18} />}
            onClick={() => navigate("/frigo?mode=scan")}
          >
            {photo ? "Revenir à la photo" : "Prendre une photo"}
          </Button>
        </>
      ) : photo ? (
        <PhotoPreview
          photo={photo}
          onRetake={() => setPhoto(null)}
          onManualEntry={handleManualEntry}
        />
      ) : (
        <CameraCapture
          onPhotoCaptured={setPhoto}
          onManualEntry={handleManualEntry}
        />
      )}
    </div>
  );
}
