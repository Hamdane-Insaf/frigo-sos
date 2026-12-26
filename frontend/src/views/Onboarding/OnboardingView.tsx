import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { Button } from "../../components/ui/Button";
import { onboardingSlides } from "../../features/onboarding/onboardingData";
import { Brand } from "../../components/shared/Brand";

import "./OnboardingView.css";

interface OnboardingViewProps {
  onComplete: () => void;
}

export function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSlide = onboardingSlides[currentIndex];

  const isLastSlide = currentIndex === onboardingSlides.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      onComplete();
      return;
    }

    setCurrentIndex((previous) => previous + 1);
  };

  return (
    <main className="onboarding">
      <header className="onboarding__header">
        <Brand />

        {!isLastSlide && (
          <Button variant="ghost" size="sm" onClick={onComplete}>
            Passer
          </Button>
        )}
      </header>

      <div className="onboarding__visual">
        <img
          key={currentSlide.id}
          src={currentSlide.image}
          alt={currentSlide.imageAlt}
          className="onboarding__image"
        />
      </div>

      <section className="onboarding__content" aria-live="polite">
        <h1 className="onboarding__title">{currentSlide.title}</h1>

        <p className="onboarding__description">{currentSlide.description}</p>
      </section>

      <footer className="onboarding__footer">
        <div
          className="onboarding__pagination"
          role="group"
          aria-label={`Écran ${currentIndex + 1} sur ${onboardingSlides.length}`}
        >
          {onboardingSlides.map((slide, index) => (
            <span
              key={slide.id}
              aria-hidden="true"
              className={[
                "onboarding__dot",
                index === currentIndex ? "onboarding__dot--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            />
          ))}
        </div>

        <Button
          size="md"
          rightIcon={<ArrowRight size={18} />}
          onClick={handleNext}
        >
          {isLastSlide ? "C’est parti" : "Suivant"}
        </Button>
      </footer>
    </main>
  );
}
