import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { ChevronLeft, Camera } from "lucide-react";

import { Button } from "../../components/ui/Button";

import { CameraCapture } from "../../features/fridge/components/CameraCapture";

import { PhotoPreview } from "../../features/fridge/components/PhotoPreview";

import "./FridgeView.css";

const steps = ["Photo", "Ingrédients", "Préférences"];

export function FridgeView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const mode = searchParams.get("mode") ?? "scan";
  const isManual = mode === "manual";

  const activeStep = isManual ? 2 : 1;

  const [photo, setPhoto] = useState<File | null>(null);

  const handleManualEntry = () => {
    setPhoto(null);
    navigate("/frigo?mode=manual");
  };

  const handleBack = () => {
    if (photo) {
      setPhoto(null);
    } else {
      navigate("/");
    }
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

        <h1>
          {isManual ? "Saisir mes ingrédients" : "Scanner mes ingrédients"}
        </h1>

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

      {isManual ? (
        <section>
          <p className="fridge-view__description">
            La saisie manuelle sera intégrée à la prochaine étape.
          </p>

          <Button
            fullWidth
            leftIcon={<Camera size={18} />}
            onClick={() => navigate("/frigo?mode=scan")}
          >
            Prendre une photo
          </Button>
        </section>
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
