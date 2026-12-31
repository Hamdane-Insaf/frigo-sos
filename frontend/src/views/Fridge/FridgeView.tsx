import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { ChevronLeft, Camera } from "lucide-react";

import { Button } from "../../components/ui/Button";

import { CameraCapture } from "../../features/fridge/components/CameraCapture";
import { PhotoPreview } from "../../features/fridge/components/PhotoPreview";
import { IngredientList } from "../../features/fridge/components/IngredientList";

import type { Ingredient } from "../../features/fridge/types/fridge.types";

import { MealOptions } from "../../features/fridge/components/MealOptions/MealOptions";
import { startMeal, type MealDraft } from "../../features/fridge/mealDraft";
import { readProfile } from "../../storage/profile";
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

  const second = isPreferences && searchParams.get("panel") === "tastes";
  const [defaults, setDefaults] = useState<MealDraft | null>(null);
  const [draft, setDraft] = useState<MealDraft | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isPreferences || defaults) return;
    let active = true;
    readProfile()
      .then((profile) => {
        if (!active) return;
        const values = startMeal(profile);
        setDefaults(values);
        setDraft(values);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [isPreferences, defaults, attempt]);

  useEffect(() => {
    if (isPreferences) header.current?.scrollIntoView({ block: "start" });
  }, [isPreferences, second]);

  const activeStep = isPreferences ? 3 : isManual ? 2 : 1;

  const title = isPreferences
    ? "À ta façon"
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
      navigate(-1);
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
      <header ref={header} className="fridge-view__header">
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
        failed ? (
          <section role="alert">
            <p>
              Impossible de lire tes préférences. Vérifie ton profil avant de
              continuer.
            </p>
            <Button
              onClick={() => {
                setFailed(false);
                setAttempt((n) => n + 1);
              }}
            >
              Réessayer
            </Button>
          </section>
        ) : draft && defaults ? (
          <MealOptions
            key={second ? "tastes" : "time"}
            draft={draft}
            ingredients={ingredients}
            second={second}
            onChange={setDraft}
            onNext={() =>
              navigate("/frigo?mode=manual&step=preferences&panel=tastes")
            }
            onEdit={handleBack}
          />
        ) : (
          <p role="status">Lecture de ton profil…</p>
        )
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
