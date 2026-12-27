import { motion, useReducedMotion } from "motion/react";

import notebook from "../../../assets/home/recipe-notebook.png";

import "./HomeHero.css";

export function HomeHero() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="home-hero">
      <div className="home-hero__backdrop" aria-hidden="true" />

      <motion.img
        src={notebook}
        alt="Carnet de recettes illustré entouré d'ingrédients frais"
        className="home-hero__illustration"
        initial={reduceMotion ? false : { scale: 0.94, rotate: -3 }}
        animate={{
          scale: 1,
          rotate: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          ease: "easeOut",
        }}
      />
    </div>
  );
}
