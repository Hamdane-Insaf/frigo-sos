import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Minus, Plus, ShoppingBasket } from "lucide-react";
import { Button } from "../../../../components/ui/Button";
import {
  allergens,
  diets,
  equipment,
  parseAversions,
} from "../../../profile/preferences";
import { cuisineLabels } from "../../../recipes/recipeMappers";
import { mealDurations, type MealPreferences } from "../../mealPreferences";
import { mealBudget, prepareMeal, type MealDraft } from "../../mealDraft";
import "./MealOptions.css";

interface Props {
  ingredients: readonly { name: string }[];
  draft: MealDraft;
  onChange: (draft: MealDraft) => void;
  onNext: () => void;
  onEdit: () => void;
  second: boolean;
}

function Chips<K extends string>({
  labels,
  values,
  change,
}: {
  labels: Record<K, string>;
  values: K[];
  change: (next: K[]) => void;
}) {
  return (
    <div className="meal__chips">
      {(Object.keys(labels) as K[]).map((code) => {
        const selected = values.includes(code);
        return (
          <button
            key={code}
            type="button"
            aria-pressed={selected}
            onClick={() =>
              change(
                selected ? values.filter((k) => k !== code) : [...values, code],
              )
            }
          >
            {selected && <Check size={14} aria-hidden="true" />}
            {labels[code]}
          </button>
        );
      })}
    </div>
  );
}

export function MealOptions({
  draft,
  onChange,
  ingredients,
  onNext,
  onEdit,
  second,
}: Props) {
  const [error, setError] = useState("");
  const [request, setRequest] = useState<ReturnType<typeof prepareMeal> | null>(
    null,
  );
  const reduced = useReducedMotion();
  const { meal } = draft;
  const durationIndex = mealDurations.indexOf(meal.max_duration_minutes);
  const cuisines = Object.keys(cuisineLabels) as (keyof typeof cuisineLabels)[];
  const avoid = parseAversions(draft.avoid);
  const names = [
    ...new Set([
      ...ingredients.map((item) => item.name.trim().toLowerCase()),
      ...avoid,
    ]),
  ];

  function update(next: Partial<MealDraft>) {
    setError("");
    setRequest(null);
    onChange({ ...draft, ...next });
  }

  function choose(next: Partial<MealPreferences>) {
    update({ meal: { ...meal, ...next } });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      if (!second) {
        mealBudget(draft);
        onNext();
        return;
      }
      setRequest(prepareMeal(ingredients, draft));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Vérifie tes choix.");
    }
  }

  return (
    <motion.form
      className="meal"
      onSubmit={submit}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
    >
      {!second ? (
        <>
          <fieldset>
            <legend>Pour combien de personnes ?</legend>
            <div className="meal__stepper">
              <button
                type="button"
                aria-label="Une personne de moins"
                disabled={meal.servings === 1}
                onClick={() => choose({ servings: meal.servings - 1 })}
              >
                <Minus size={18} />
              </button>
              <output>
                {meal.servings} {meal.servings === 1 ? "personne" : "personnes"}
              </output>
              <button
                type="button"
                aria-label="Une personne de plus"
                disabled={meal.servings === 20}
                onClick={() => choose({ servings: meal.servings + 1 })}
              >
                <Plus size={18} />
              </button>
            </div>
          </fieldset>

          <fieldset>
            <legend>Temps de cuisine</legend>
            <label className="meal__line" htmlFor="meal-time">
              Maximum <strong>{meal.max_duration_minutes} min</strong>
            </label>
            <input
              id="meal-time"
              type="range"
              min={0}
              max={mealDurations.length - 1}
              step={1}
              value={durationIndex}
              aria-valuetext={meal.max_duration_minutes + " minutes"}
              onChange={(e) =>
                choose({
                  max_duration_minutes:
                    mealDurations[Number(e.target.value)] ?? 30,
                })
              }
            />
            <div className="meal__ticks" aria-hidden="true">
              {mealDurations.map((time) => (
                <span key={time}>{time}</span>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Courses d’appoint</legend>
            <label className="meal__line">
              <span>Je peux acheter ce qui manque</span>
              <input
                type="checkbox"
                role="switch"
                checked={meal.allow_missing_ingredients}
                onChange={(e) =>
                  choose({ allow_missing_ingredients: e.target.checked })
                }
              />
            </label>
            {meal.allow_missing_ingredients && (
              <>
                <p>Budget supplémentaire en DH, facultatif</p>
                <div className="meal__budget">
                  <label>
                    Minimum
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      placeholder="0"
                      value={draft.min}
                      onChange={(e) => update({ min: e.target.value })}
                    />
                  </label>
                  <label>
                    Maximum
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      placeholder="Libre"
                      value={draft.max}
                      onChange={(e) => update({ max: e.target.value })}
                    />
                  </label>
                </div>
              </>
            )}
          </fieldset>
          <button className="meal__edit" type="button" onClick={onEdit}>
            <ShoppingBasket size={17} aria-hidden="true" /> Modifier mes
            ingrédients ({ingredients.length})
          </button>
        </>
      ) : (
        <>
          <button type="button" className="meal__edit" onClick={onEdit}>
            {meal.servings} pers. · {meal.max_duration_minutes} min · Modifier
          </button>
          <fieldset>
            <legend>Cuisine</legend>
            <div className="meal__chips">
              <button
                type="button"
                aria-pressed={!meal.cuisine}
                onClick={() => choose({ cuisine: null })}
              >
                Toutes
              </button>
              {cuisines.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={meal.cuisine === code}
                  onClick={() => choose({ cuisine: code })}
                >
                  {cuisineLabels[code]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Régimes alimentaires</legend>
            <Chips
              labels={diets}
              values={meal.diets}
              change={(values) => choose({ diets: values })}
            />
          </fieldset>
          <fieldset>
            <legend>Ingrédients à éviter</legend>
            <p>Sélectionne ceux que tu veux exclure de ce repas.</p>
            <div className="meal__chips">
              {names.map((name) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={avoid.includes(name)}
                  onClick={() =>
                    update({
                      avoid: (avoid.includes(name)
                        ? avoid.filter((item) => item !== name)
                        : [...avoid, name]
                      ).join(", "),
                    })
                  }
                >
                  {avoid.includes(name) && (
                    <Check size={14} aria-hidden="true" />
                  )}
                  {name}
                </button>
              ))}
            </div>
            <label>
              Liste des exclusions
              <input
                type="text"
                placeholder="Ex. coriandre, olives"
                value={draft.avoid}
                onChange={(e) => update({ avoid: e.target.value })}
              />
            </label>
          </fieldset>
          <fieldset>
            <legend>Allergènes à exclure</legend>
            <Chips
              labels={allergens}
              values={meal.excluded_allergens}
              change={(values) => choose({ excluded_allergens: values })}
            />
            <p>Vérifie toujours les ingrédients et leurs étiquettes.</p>
          </fieldset>
          <fieldset>
            <legend>Équipement disponible</legend>
            <Chips
              labels={equipment}
              values={meal.equipment}
              change={(values) => choose({ equipment: values })}
            />
          </fieldset>
        </>
      )}
      {second && (
        <p className="meal__temporary-note">
          Ces modifications concernent uniquement ce repas.
        </p>
      )}

      {error && <p role="alert">{error}</p>}
      <Button
        fullWidth
        type="submit"
        rightIcon={second ? <Check size={18} /> : <ArrowRight size={18} />}
      >
        {second ? "Valider ce repas" : "Cuisine et régimes"}
      </Button>
      {request && (
        <div className="meal__note" role="status">
          <strong>Choix validés pour ce repas</strong>
          <p>
            {request.servings} pers. · {request.max_duration_minutes} min ·{" "}
            {meal.cuisine ? cuisineLabels[meal.cuisine] : "Toutes les cuisines"}
          </p>
          <p>
            {request.allow_missing_ingredients
              ? request.budget
                ? "Achats jusqu’à " + request.budget.max_mad + " DH"
                : "Achats autorisés"
              : "Sans achats complémentaires"}
          </p>
          <p>La recherche de recettes n’a pas encore été lancée.</p>
        </div>
      )}
    </motion.form>
  );
}
