import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ChevronRight, Utensils } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "../../components/ui/Button";
import { readEntry, readNotebook } from "../../storage/notebook";
import { useNotebookQuery } from "../../features/notebook/useNotebookQuery";
import { toRecipePreview } from "../../features/recipes/recipeMappers";
import { RecipeContent } from "../RecipeDetails/RecipeDetailsView";
import "../../features/notebook/notebook.css";

function dayLabel(iso: string) {
  const date = new Date(iso);
  if (date.toDateString() === new Date().toDateString()) return "Cuisiné aujourd’hui";
  return "Cuisiné le " + date.toLocaleDateString("fr-FR", { dateStyle: "long" });
}

function Thumbnail({ url }: { url?: string | undefined }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="book-thumb">
      {url && !broken ? <img src={url} alt="" onError={() => setBroken(true)} />
        : <Utensils size={22} aria-hidden="true" />}
    </span>
  );
}

export function NotebookView() {
  const [params, setParams] = useSearchParams();
  const history = params.get("onglet") === "historique";
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { result, retry } = useNotebookQuery(readNotebook);
  const data = result.status === "ready" ? result.data : null;
  const rows = history ? data?.cooked : data?.saved;
  const kind = history ? "historique" : "favoris";

  return (
    <section className="book-view">
      <small>Tes recettes</small>
      <h1>Mon carnet</h1>
      <div className="book-tabs" role="group" aria-label="Contenu du carnet">
        <button aria-pressed={!history} onClick={() => setParams({}, { replace: true })}>
          Favoris {data && '(' + data.saved.length + ')'}
        </button>
        <button aria-pressed={history}
          onClick={() => setParams({ onglet: "historique" }, { replace: true })}>
          Historique {data && '(' + data.cooked.length + ')'}
        </button>
      </div>
      {result.status === "loading" && <p role="status">Ouverture du carnet…</p>}
      {result.status === "error" && (
        <div role="alert"><p>Le stockage local est indisponible.</p>
          <Button onClick={retry}>Réessayer</Button>
        </div>
      )}
      {rows && (
        <motion.div key={kind} initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
          {!rows.length && (
            <div className="book-empty">
              <img src="/icons/pwa-192x192.png" alt="" />
              <h2>{history ? "À toi de cuisiner !" : "Ton carnet t’attend"}</h2>
              <p>{history ? "Tes recettes terminées apparaîtront ici."
                : "Ajoute une recette à tes favoris depuis sa fiche pour la retrouver ici."}</p>
              <Button variant="secondary" onClick={() => navigate("/explorer")}>
                Explorer les recettes
              </Button>
            </div>
          )}
          {rows.map((item, i) => {
            const cooked = "entry_id" in item;
            const id = cooked ? item.entry_id : item.recipe_id;
            const date = cooked ? dayLabel(item.cooked_at) : "";
            const previous = data?.cooked[i - 1];
            const preview = toRecipePreview(item.recipe);
            const count = cooked ? item.servings : item.recipe.servings;
            return (
              <div key={id}>
                {date && (!previous || dayLabel(previous.cooked_at) !== date) && <h2>{date}</h2>}
                <Link className="book-row" to={"/carnet/" + kind + "/" + encodeURIComponent(id)}>
                  <Thumbnail url={preview.imageUrl} />
                  <span>
                    <strong>{item.recipe.title}</strong>
                    <small>{item.recipe.duration_minutes} min · {count} {count === 1 ? "personne" : "personnes"}</small>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </motion.div>
      )}
    </section>
  );
}

export function NotebookRecipeView() {
  const { kind = "", entryId = "" } = useParams();
  return <Entry key={kind + entryId} kind={kind} id={entryId} />;
}

function Entry({ kind, id }: { kind: string; id: string }) {
  const navigate = useNavigate();
  const query = useCallback(() => readEntry(kind, id), [kind, id]);
  const [item, setItem] = useState<Awaited<ReturnType<typeof readEntry>>>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    query().then(value => {
      if (active && value) setItem(value);
      else if (active) setError(true);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [query, attempt]);
  const path = kind === "historique" ? "/carnet?onglet=historique" : "/carnet";
  if (item) {
    return <RecipeContent recipe={item.recipe}
      initialServings={"servings" in item ? item.servings : item.recipe.servings}
      onBack={() => navigate(path, { replace: true })} />;
  }
  return error ? (
    <div className="book-view">
      <p role="alert">Cette recette est indisponible dans ton carnet.</p>
      <Button onClick={() => { setError(false); setAttempt(n => n + 1); }}>Réessayer</Button>
      <Link to={path}>Retour au carnet</Link>
    </div>
  ) : <p role="status">Lecture de la recette…</p>;
}
