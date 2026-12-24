import { Camera, Pencil, ArrowRight, Check } from "lucide-react";

import { Button } from "./components/ui/Button";

function App() {
  return (
    <main
      style={{
        maxWidth: 480,
        margin: "0 auto",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <h1>Frigo SOS</h1>

      <p>Design System — Boutons</p>

      <Button fullWidth leftIcon={<Camera size={20} />}>
        Scanner mon frigo
      </Button>

      <Button fullWidth variant="secondary" leftIcon={<Pencil size={18} />}>
        Saisir mes ingrédients
      </Button>

      <Button variant="ghost" rightIcon={<ArrowRight size={18} />}>
        Passer
      </Button>

      <Button fullWidth disabled leftIcon={<Check size={18} />}>
        Valider mes ingrédients
      </Button>

      <Button fullWidth loading>
        Recherche en cours...
      </Button>

      <Button fullWidth onClick={() => alert("Composant fonctionnel !")}>
        Tester le bouton
      </Button>
    </main>
  );
}

export default App;
