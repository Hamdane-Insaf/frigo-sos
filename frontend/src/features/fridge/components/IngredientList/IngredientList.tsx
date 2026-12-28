import { useState } from "react";
import type { FormEvent } from "react";

import { ArrowRight, Check, Plus, ShoppingBasket, X } from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

import { Button } from "../../../../components/ui/Button";
import { Input } from "../../../../components/ui/Input";

import { IngredientChip } from "../IngredientChip";

import type { Ingredient } from "../../types/fridge.types";

import "./IngredientList.css";

interface IngredientListProps {
  ingredients: Ingredient[];
  onChange: (ingredients: Ingredient[]) => void;
  onValidate: () => void;
}

function normalizeIngredient(name: string) {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFC")
    .toLocaleLowerCase("fr");
}

function createIngredientId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

export function IngredientList({
  ingredients,
  onChange,
  onValidate,
}: IngredientListProps) {
  const reduceMotion = useReducedMotion();

  const [value, setValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const resetInput = () => {
    setValue("");
    setEditingId(null);
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = value.trim().replace(/\s+/g, " ");

    if (!name) return;

    const alreadyExists = ingredients.some(
      (ingredient) =>
        ingredient.id !== editingId &&
        normalizeIngredient(ingredient.name) === normalizeIngredient(name),
    );

    if (alreadyExists) {
      setError("Cet ingrédient est déjà dans ta liste.");
      return;
    }

    if (editingId) {
      onChange(
        ingredients.map((ingredient) =>
          ingredient.id === editingId ? { ...ingredient, name } : ingredient,
        ),
      );
    } else {
      onChange([
        ...ingredients,
        {
          id: createIngredientId(),
          name,
        },
      ]);
    }

    resetInput();
  };

  const handleEdit = (ingredient: Ingredient) => {
    setEditingId(ingredient.id);
    setValue(ingredient.name);
    setError("");
  };

  const handleRemove = (id: string) => {
    onChange(ingredients.filter((ingredient) => ingredient.id !== id));

    if (editingId === id) {
      resetInput();
    }
  };

  return (
    <motion.section
      className="ingredient-list"
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3 }}
    >
      <div className="ingredient-list__heading">
        <h2>Dans ton frigo</h2>

        <span className="ingredient-list__count" aria-live="polite">
          {ingredients.length} ingrédient
          {ingredients.length > 1 ? "s" : ""}
        </span>
      </div>

      <p className="ingredient-list__description">
        Ajoute ou corrige les ingrédients dont tu disposes.
      </p>

      <form className="ingredient-list__form" onSubmit={handleSubmit}>
        <Input
          aria-label="Nom de l’ingrédient"
          placeholder="Ex. : tomates, œufs..."
          value={value}
          maxLength={60}
          onChange={(event) => {
            setValue(event.target.value);
            setError("");
          }}
        />

        <button
          type="submit"
          className="ingredient-list__add"
          disabled={!value.trim()}
          aria-label={
            editingId ? "Enregistrer la modification" : "Ajouter l’ingrédient"
          }
        >
          {editingId ? <Check size={20} /> : <Plus size={20} />}
        </button>

        {editingId && (
          <button
            type="button"
            className="ingredient-list__cancel"
            onClick={resetInput}
            aria-label="Annuler la modification"
          >
            <X size={18} />
          </button>
        )}
      </form>

      {error && (
        <p className="ingredient-list__error" role="alert">
          {error}
        </p>
      )}

      <div className="ingredient-list__items">
        {ingredients.length === 0 ? (
          <div className="ingredient-list__empty">
            <ShoppingBasket size={36} strokeWidth={1.4} />

            <h3>Ton panier est encore vide</h3>

            <p>Ajoute ton premier ingrédient.</p>
          </div>
        ) : (
          ingredients.map((ingredient) => (
            <IngredientChip
              key={ingredient.id}
              ingredient={ingredient}
              onEdit={handleEdit}
              onRemove={handleRemove}
            />
          ))
        )}
      </div>

      <Button
        fullWidth
        disabled={ingredients.length === 0 || editingId !== null}
        rightIcon={<ArrowRight size={18} />}
        onClick={onValidate}
      >
        Valider mes ingrédients
      </Button>
    </motion.section>
  );
}
