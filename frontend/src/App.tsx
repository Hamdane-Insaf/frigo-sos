import { useState } from "react";

import { Camera, Pencil, Search, Plus, ArrowRight } from "lucide-react";

import { Button } from "./components/ui/Button";
import { Input } from "./components/ui/Input";

function App() {
  const [ingredient, setIngredient] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);

  const handleAddIngredient = () => {
    const value = ingredient.trim();

    if (!value) return;

    setIngredients((previous) => [...previous, value]);
    setIngredient("");
  };

  return (
    <main
      style={{
        maxWidth: 480,
        margin: "0 auto",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <h1>Frigo SOS</h1>

      <p>Design System — Composants UI</p>

      <Button fullWidth leftIcon={<Camera size={20} />}>
        Scanner mon frigo
      </Button>

      <Button variant="secondary" fullWidth leftIcon={<Pencil size={18} />}>
        Saisir mes ingrédients
      </Button>

      <Button variant="ghost" rightIcon={<ArrowRight size={18} />}>
        Passer
      </Button>

      <Button loading fullWidth>
        Recherche en cours...
      </Button>

      <Input
        aria-label="Rechercher une recette"
        placeholder="Rechercher une recette..."
        leftIcon={<Search size={20} />}
      />

      <form
        style={{ display: "flex", gap: 8, alignItems: "center" }}
        onSubmit={(event) => {
          event.preventDefault();
          handleAddIngredient();
        }}
      >
        <Input
          aria-label="Nom de l'ingrédient"
          placeholder="Ex. tomate, riz..."
          value={ingredient}
          onChange={(event) => setIngredient(event.target.value)}
        />

        <Button
          type="submit"
          aria-label="Ajouter un ingrédient"
          disabled={!ingredient.trim()}
        >
          <Plus size={20} />
        </Button>
      </form>

      {ingredients.length > 0 && (
        <ul>
          {ingredients.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      )}

      <Input label="Ton prénom" placeholder="Ex. Nour" />

      <Input
        label="Ingrédient"
        error="Veuillez saisir un ingrédient."
        readOnly
      />
    </main>
  );
}

export default App;
