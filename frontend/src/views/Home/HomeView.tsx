import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

import { Camera, Pencil, Search } from "lucide-react";

import { Brand } from "../../components/shared/Brand";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

import { HomeHero } from "../../features/home/components/HomeHero";
import { ChefTip } from "../../features/home/components/ChefTip";
import { RecipeIdeas } from "../../features/home/components/RecipeIdeas";
import { CuisineCategories } from "../../features/home/components/CuisineCategories";

import "./HomeView.css";

export function HomeView() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [search, setSearch] = useState("");

  const handleSearch = () => {
    if (!search.trim()) return;

    navigate(`/explorer?q=${encodeURIComponent(search.trim())}`);
  };

  const entrance = reduceMotion ? false : { opacity: 0, y: 12 };

  return (
    <div className="home-view">
      {/* Application brand */}

      <header className="home-view__header">
        <Brand />
      </header>

      {/* Introduction */}

      <motion.section
        className="home-view__intro"
        initial={entrance}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.4 }}
      >
        <p className="home-view__greeting">Bonjour !</p>

        <h1 className="home-view__title">
          On cuisine <br />
          <em>quoi</em> aujourd'hui ?
        </h1>

        <HomeHero />
      </motion.section>

      {/* Quick actions */}

      <motion.section
        className="home-view__actions"
        aria-label="Actions rapides"
        initial={entrance}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          delay: reduceMotion ? 0 : 0.1,
        }}
      >
        <Button
          fullWidth
          leftIcon={<Camera size={20} />}
          onClick={() => navigate("/frigo?mode=scan")}
        >
          Scanner mon frigo
        </Button>

        <Button
          variant="secondary"
          fullWidth
          leftIcon={<Pencil size={18} />}
          onClick={() => navigate("/frigo?mode=manual")}
        >
          Saisir mes ingrédients
        </Button>
      </motion.section>

      {/* Recipe search */}

      <motion.form
        className="home-view__search"
        role="search"
        initial={entrance}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          delay: reduceMotion ? 0 : 0.2,
        }}
        onSubmit={(event) => {
          event.preventDefault();
          handleSearch();
        }}
      >
        <Input
          type="search"
          enterKeyHint="search"
          aria-label="Rechercher une recette"
          placeholder="Rechercher une recette..."
          leftIcon={<Search size={20} />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </motion.form>

      {/* Recipe suggestions */}

      <RecipeIdeas />

      {/* International cuisines */}

      <CuisineCategories />

      {/* Daily cooking tip */}

      <motion.div
        initial={entrance}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          delay: reduceMotion ? 0 : 0.3,
        }}
      >
        <ChefTip />
      </motion.div>
    </div>
  );
}
