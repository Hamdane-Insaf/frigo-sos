import { useId, useRef, useState } from "react";
import { ingredientKey, suggestIngredients, searchKey } from "../../data/ingredientDictionary";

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

  const listId = useId();
  const field = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = suggestIngredients(value, ingredients
    .filter(item => item.id !== editingId).map(item => item.name));
  const visible = open && options.length > 0;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const resetInput = () => {
    close();
    setValue("");
    setEditingId(null);
    setError("");
  };

  const save = (raw: string) => {
    close();
    const name = raw.trim().replace(/\s+/g, " ");
    if (!name) return;

    const alreadyExists = ingredients.some(
      (ingredient) =>
        ingredient.id !== editingId &&
        ingredientKey(ingredient.name) === ingredientKey(name),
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
    field.current?.querySelector("input")?.focus();
  };

  const handleEdit = (ingredient: Ingredient) => {
    close();
    field.current?.querySelector("input")?.focus();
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

      <form
        className="ingredient-list__form"
        onSubmit={(event) => {
          event.preventDefault();
          save(value);
        }}
      >
        <div ref={field} className="ingredient-search">
          <Input
            role="combobox"
            aria-label="Nom de l’ingrédient"
            aria-autocomplete="list"
            aria-controls={visible ? listId : undefined}
            aria-expanded={visible}
            aria-activedescendant={
              visible && options[active] ? listId + "-" + active : undefined
            }
            autoComplete="off"
            placeholder="Ex. : tomates, œufs..."
            value={value}
            maxLength={60}
            onFocus={() => setOpen(true)}
            onBlur={close}
            onChange={(event) => {
              setValue(event.target.value);
              setOpen(true);
              setActive(-1);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              const key = event.key;
              if (key === "Escape") {
                close();
              } else if (options.length && (key === "ArrowDown" || key === "ArrowUp")) {
                event.preventDefault();
                setOpen(true);
                setActive(key === "ArrowDown" ? (active + 1) % options.length
                  : active <= 0 ? options.length - 1 : active - 1);
              } else if (key === "Enter" && visible && options[active]) {
                event.preventDefault();
                save(options[active]);
              }
            }}
          />
          {visible && (
            <motion.ul
              id={listId}
              role="listbox"
              aria-label="Suggestions d’ingrédients"
              className="ingredient-search__options"
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.14 }}
            >
              {options.map((name, index) => {
                let end = 0;
                const prefix = searchKey(value);
                while (end < name.length && !searchKey(name.slice(0, end)).startsWith(prefix)) end++;
                return (
                  <li
                    key={name}
                    id={listId + "-" + index}
                    role="option"
                    aria-selected={index === active}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => save(name)}
                  >
                    <span><strong>{name.slice(0, end)}</strong>{name.slice(end)}</span>
                    <Plus size={16} aria-hidden="true" />
                  </li>
                );
              })}
            </motion.ul>
          )}
        </div>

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
