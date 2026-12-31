import { CookingSuccess } from "./components/CookingSuccess";
import { saveCooking } from "../../storage/notebook";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Thermometer,
  Timer,
  X,
} from "lucide-react";

import type { ApiRecipe } from "../../api/recipes.api";
import { Button } from "../../components/ui/Button";
import {
  advance,
  clock,
  initialTimer,
  timerDuration,
  toggle,
} from "./countdown";
import type { Countdown } from "./countdown";
import "./CookingMode.css";

interface Props {
  recipe: ApiRecipe;
  servings: number;
  onExit: () => void;
}

export function CookingMode({ recipe, servings, onExit }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const steps = [...recipe.steps].sort((a, b) => a.position - b.position);
  const entry = useRef<Parameters<typeof saveCooking>[0] | null>(null);
  const [record, setRecord] = useState<"saving" | "saved" | "error">("saving");

  async function recordCooking() {
    setRecord("saving");
    try {
      entry.current ??= {
        entry_id: crypto.randomUUID(),
        cooked_at: new Date().toISOString(),
        recipe,
        servings,
      };
      await saveCooking(entry.current);
      setRecord("saved");
    } catch {
      setRecord("error");
    }
  }

  const [index, setIndex] = useState(0);
  const [timers, setTimers] = useState<Record<number, Countdown>>({});
  const step = steps[index];
  const duration = step ? timerDuration(step) : 0;
  const timer = timers[index] ?? initialTimer(duration);
  const running = timer.deadline !== null;
  const done = timer.left === 0;
  const last = index === steps.length - 1;

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo(0, 0);
  }, [index]);

  useEffect(() => {
    if (!running) return;
    function update() {
      const now = Date.now();
      setTimers((previous) => ({
        ...previous,
        [index]: advance(previous[index] ?? initialTimer(0), now),
      }));
    }
    const interval = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, [index, running]);

  function exit() {
    if (
      running &&
      !window.confirm("Quitter la recette et arrêter le minuteur ?")
    )
      return;
    onExit();
  }

  function move(next: number) {
    if (running) {
      if (!window.confirm("Mettre le minuteur en pause et changer d’étape ?"))
        return;
      setTimers({ ...timers, [index]: toggle(timer, Date.now()) });
    }
    if (next === steps.length) void recordCooking();
    setIndex(next);
  }

  return (
    <dialog
      ref={dialog}
      className="cook"
      aria-labelledby="cook-title"
      onCancel={(event) => {
        event.preventDefault();
        exit();
      }}
    >
      {step ? (
        <div className="cook__page">
          <header>
            <button
              type="button"
              className="cook__icon"
              onClick={exit}
              aria-label="Quitter le mode cuisine"
            >
              <X size={18} />
            </button>
            <div>
              <div className="cook__line">
                <span id="cook-title">{recipe.title}</span>
                <strong>
                  {index + 1}/{steps.length}
                </strong>
              </div>
              <progress
                aria-label="Étape en cours"
                max={steps.length}
                value={index + 1}
              />
            </div>
          </header>

          <motion.section
            className="cook__step"
            key={index}
            initial={reduced ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduced ? 0 : 0.22 }}
          >
            <div>
              <p className="cook__number" aria-hidden="true">
                {index + 1}
              </p>
              <h2 ref={heading} tabIndex={-1}>
                <span className="cook__sr">
                  Étape {index + 1} sur {steps.length}.{" "}
                </span>
                {step.instruction}
              </h2>
              {step.temperature_celsius != null && (
                <span className="cook__heat">
                  <Thermometer size={17} /> {step.temperature_celsius} °C
                </span>
              )}
            </div>

            {duration > 0 ? (
              <div className="cook__timer">
                <Timer aria-hidden="true" size={21} />
                <div>
                  <small role="status">
                    {done
                      ? "Temps écoulé"
                      : running
                        ? "En cours"
                        : timer.left === duration
                          ? "Minuteur"
                          : "En pause"}
                  </small>
                  <strong role="timer" aria-label="Temps restant">
                    {clock(timer.left)}
                  </strong>
                </div>
                <button
                  type="button"
                  className="cook__icon"
                  aria-label="Réinitialiser le minuteur"
                  onClick={() =>
                    setTimers({ ...timers, [index]: initialTimer(duration) })
                  }
                >
                  <RotateCcw size={18} />
                </button>
                <button
                  type="button"
                  className="cook__icon cook__play"
                  aria-label={
                    running
                      ? "Pause"
                      : done
                        ? "Relancer"
                        : timer.left === duration
                          ? "Démarrer"
                          : "Reprendre"
                  }
                  onClick={() =>
                    setTimers({
                      ...timers,
                      [index]: toggle(
                        done ? initialTimer(duration) : timer,
                        Date.now(),
                      ),
                    })
                  }
                >
                  {running ? <Pause size={19} /> : <Play size={19} />}
                </button>
              </div>
            ) : (
              (step.duration_minutes ?? 0) > 0 && (
                <div className="cook__timer">
                  <Clock size={21} aria-hidden="true" />
                  <div>
                    <small>Temps estimé</small>
                    <strong>{step.duration_minutes} min</strong>
                  </div>
                </div>
              )
            )}
          </motion.section>

          <footer>
            <button
              type="button"
              className="cook__icon"
              disabled={index === 0}
              aria-label="Étape précédente"
              onClick={() => move(index - 1)}
            >
              <ChevronLeft size={19} />
            </button>
            <Button
              fullWidth
              rightIcon={last ? <Check size={18} /> : <ArrowRight size={18} />}
              onClick={() => move(index + 1)}
            >
              {last ? "J’ai terminé" : "Étape suivante"}
            </Button>
          </footer>
        </div>
      ) : (
        <CookingSuccess
          recipe={recipe}
          servings={servings}
          headingRef={heading}
          record={record}
          onRetry={recordCooking}
          onExit={exit}
        />
      )}
    </dialog>
  );
}
