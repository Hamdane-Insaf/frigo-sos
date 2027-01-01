import { useRef, useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Pencil, LockKeyhole, ChevronDown, CookingPot, Leaf, ShieldCheck, Utensils } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { cuisineLabels } from "../../features/recipes/recipeMappers";
import {
  allergens, diets, equipment, summarize, notebookStats, emptyProfile, parseAversions, parseBudget, type Profile,
} from "../../features/profile/preferences";
import { readProfile, resetProfile, saveProfile } from "../../storage/profile";
import { useNotebookQuery } from "../../features/notebook/useNotebookQuery";
import { readNotebook } from "../../storage/notebook";
import "./ProfileView.css";

function Stats() {
  const { result, retry } = useNotebookQuery(readNotebook);
  if (result.status === "error") {
    return <button type="button" className="prefs__reset" onClick={retry}>Statistiques indisponibles · Réessayer</button>;
  }
  const counts = result.status === "ready"
    ? notebookStats(result.data.saved.length, result.data.cooked)
    : [];
  return (
    <dl className="prefs__stats" aria-label="Mon activité">
      {["Favori", "Cuisson", "Cuisine"].map((label, i) => (
        <div key={label}>
          <dt>{label}{(counts[i] ?? 0) > 1 ? "s" : ""}</dt>
          <dd>{counts[i] ?? "–"}</dd>
        </div>
      ))}
    </dl>
  );
}

function Choices<K extends string>({ labels, selected, onChange }: {
  labels: Record<K, string>;
  selected: K[];
  onChange: (values: K[]) => void;
}) {
  return (
    <div className="prefs__choices">
      {(Object.keys(labels) as K[]).map(key => {
        const active = selected.includes(key);
        return (
          <button type="button" key={key} aria-pressed={active}
            onClick={() => onChange(active ? selected.filter(item => item !== key) : [...selected, key])}>
            {active && <Check size={15} aria-hidden="true" />}
            {labels[key]}
          </button>
        );
      })}
    </div>
  );
}

function ProfileForm({ initial }: { initial: Profile }) {
  const [profile, setProfile] = useState(initial);
  const [avoid, setAvoid] = useState(initial.aversions.join(", "));
  const [min, setMin] = useState(String(initial.budget?.min_mad ?? ""));
  const [max, setMax] = useState(String(initial.budget?.max_mad ?? ""));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const reduced = useReducedMotion();

  const [editing, setEditing] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const budgetSection = useRef<HTMLDetailsElement>(null);
  const name = profile.firstName?.trim() || "Chef";
  const ingredients = parseAversions(avoid);
  const kitchen = profile.equipment.map(key => equipment[key]);
  if (max) kitchen.push(max + " DH max.");
  const codes = Object.keys(cuisineLabels) as (keyof typeof cuisineLabels)[];

  useEffect(() => {
    if (editing) nameInput.current?.focus();
  }, [editing]);

  function edit(change: Partial<Profile>) {
    setMessage("");
    setError("");
    setProfile(prev => ({ ...prev, ...change }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setMessage("");
    setError("");
    let budget: Profile["budget"];
    try {
      budget = parseBudget(min, max);
    } catch (reason) {
      if (budgetSection.current) budgetSection.current.open = true;
      setError(reason instanceof Error ? reason.message : "Vérifie le budget.");
      return;
    }
    setBusy(true);
    try {
      const next = { ...profile, firstName: profile.firstName?.trim() ?? "", budget, aversions: parseAversions(avoid) };
      await saveProfile(next);
      setEditing(false);
      setProfile(next);
      setAvoid(next.aversions.join(", "));
      setMin(String(budget?.min_mad ?? ""));
      setMessage("Préférences enregistrées sur cet appareil.");
    } catch {
      setError("Enregistrement impossible. Tes choix restent affichés, tu peux réessayer.");
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (busy || !window.confirm("Effacer ton prénom et tes préférences de ce navigateur ? Ton carnet sera conservé.")) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await resetProfile();
      setEditing(false);
      setProfile(emptyProfile());
      setAvoid("");
      setMin("");
      setMax("");
      setMessage("Préférences effacées. Ton carnet est conservé.");
    } catch {
      setError("Impossible d’effacer les préférences. Réessaie.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.form onSubmit={submit} initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.24 }}>
      <header>
        <div>
          <small>Mon profil</small>
          <div className="prefs__greeting">
            <h1>Bonjour, <em>{name}</em> !</h1>
            <button type="button" aria-label="Modifier mon prénom" aria-expanded={editing}
              disabled={busy} onClick={() => setEditing(!editing)}>
              <Pencil size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        <img src="/icons/pwa-192x192.png" width="56" height="56" alt="" />
      </header>
      {editing && (
        <label className="prefs__name">Prénom ou pseudo (facultatif)
          <input ref={nameInput} autoComplete="given-name" maxLength={30}
            disabled={busy} placeholder="Chef" value={profile.firstName ?? ""}
            onChange={e => edit({ firstName: e.target.value })} />
        </label>
      )}

      <Stats />

      <fieldset disabled={busy}>
        <legend>Ma cuisine préférée</legend>
        <div className="prefs__choices prefs__strip">
          {codes.map(code => (
            <button type="button" key={code} aria-pressed={profile.cuisine === code}
              onClick={() => edit({ cuisine: profile.cuisine === code ? null : code })}>
              {profile.cuisine === code && <Check size={15} aria-hidden="true" />}
              {cuisineLabels[code]}
            </button>
          ))}
          <button type="button" aria-pressed={!profile.cuisine} onClick={() => edit({ cuisine: null })}>
            Toutes
          </button>
        </div>
      </fieldset>

      <fieldset disabled={busy}>
        <legend>Mes préférences</legend>
        <div className="prefs__group">
          <details>
            <summary>
              <Leaf aria-hidden="true" size={20} />
              <span>Mon alimentation
                <small>{summarize(profile.diets.map(key => diets[key]), "Aucun régime sélectionné")}</small>
              </span>
              <ChevronDown aria-hidden="true" size={17} />
            </summary>
            <Choices labels={diets} selected={profile.diets} onChange={values => edit({ diets: values })} />
          </details>

          <details>
            <summary><ShieldCheck aria-hidden="true" size={20} />
              <span>Allergènes à exclure
                <small>{summarize(profile.excluded_allergens.map(key => allergens[key]), "Aucun renseigné")}</small>
              </span>
              <ChevronDown aria-hidden="true" size={17} /></summary>
            <p>Ces choix sont enregistrés sur cet appareil. Ils ne filtrent pas encore les recettes.</p>
            <Choices labels={allergens} selected={profile.excluded_allergens}
              onChange={values => edit({ excluded_allergens: values })} />
          </details>

          <details>
            <summary><Utensils aria-hidden="true" size={20} />
              <span>Mes goûts
                <small>{ingredients.length ? "Sans " + summarize(ingredients, "") : "Ingrédients à éviter"}</small>
              </span>
              <ChevronDown aria-hidden="true" size={17} />
            </summary>
            <label>Ingrédients que je n’aime pas
              <textarea rows={2} placeholder="Ex. coriandre, olives" value={avoid}
                onChange={event => { setAvoid(event.target.value); edit({}); }} />
            </label>
          </details>

          <details ref={budgetSection}>
            <summary><CookingPot aria-hidden="true" size={20} />
              <span>Ma cuisine et mon budget
                <small>{summarize(kitchen, "Équipement et budget par repas")}</small>
              </span>
              <ChevronDown aria-hidden="true" size={17} /></summary>
            <p>Équipement disponible</p>
            <Choices labels={equipment} selected={profile.equipment}
              onChange={values => edit({ equipment: values })} />
            <p>Budget par repas en DH, facultatif</p>
            <div className="prefs__budget">
              <label>Minimum<input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0"
                value={min} onChange={event => { setMin(event.target.value); edit({}); }} /></label>
              <label>Maximum<input type="number" min="0" step="0.01" inputMode="decimal" placeholder="Libre"
                value={max} onChange={event => { setMax(event.target.value); edit({}); }} /></label>
            </div>
          </details>
        </div>
      </fieldset>
      <p className="prefs__privacy"><LockKeyhole size={15} aria-hidden="true" /> Stockage sur cet appareil uniquement</p>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <Button type="submit" fullWidth disabled={busy}>Enregistrer mes préférences</Button>
      <button className="prefs__reset" type="button" disabled={busy} onClick={reset}>
        Effacer mon profil local
      </button>
    </motion.form>
  );
}

export function ProfileView() {
  const [data, setData] = useState<Profile | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    readProfile().then(value => {
      if (active) setData(value);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  return (
    <section className="prefs">
      {error ? (
        <div role="alert">
          <p>Impossible de lire ton profil.</p>
          <Button onClick={() => { setError(false); setAttempt(n => n + 1); }}>Réessayer</Button>
        </div>
      ) : data ? <ProfileForm initial={data} /> : <p role="status">Ouverture du profil…</p>}
    </section>
  );
}
