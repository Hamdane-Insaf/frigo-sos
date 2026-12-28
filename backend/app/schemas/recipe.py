from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.schemas.cuisine import Cuisine

Language = Literal["fr", "ar"]
Difficulty = Literal["easy", "medium", "hard"]
Unit = Literal["g", "kg", "ml", "l", "piece", "tsp", "tbsp"]
Diet = Literal["vegetarian", "no_pork", "halal", "gluten_free", "lactose_free", "light"]
Allergen = Literal[
    "gluten",
    "crustaceans",
    "egg",
    "fish",
    "peanut",
    "soy",
    "milk",
    "tree_nuts",
    "celery",
    "mustard",
    "sesame",
    "sulfites",
    "lupin",
    "molluscs",
]
Equipment = Literal["oven", "microwave", "stovetop", "blender"]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class RecipeIngredient(Strict):
    id: UUID | None
    name: str = Field(min_length=1)
    quantity_per_serving: float = Field(gt=0)
    unit: Unit
    is_optional: bool


class RecipeStep(Strict):
    position: int = Field(ge=1)
    instruction: str = Field(min_length=1)
    duration_minutes: int | None = Field(ge=0)
    temperature_celsius: float | None
    timer_enabled: bool

    @model_validator(mode="after")
    def check_timer(self):
        if self.timer_enabled and not self.duration_minutes:
            raise ValueError("Un minuteur exige une durée supérieure à 0")
        return self


class Recipe(Strict):
    id: UUID
    title: str = Field(min_length=1)
    description: str
    image_url: str | None
    cuisine: Cuisine
    difficulty: Difficulty
    prep_minutes: int = Field(ge=0)
    cook_minutes: int = Field(ge=0)
    duration_minutes: int = Field(ge=1)
    servings: int = Field(ge=1, le=20)
    ingredients: list[RecipeIngredient] = Field(min_length=1)
    steps: list[RecipeStep] = Field(min_length=1)
    allergens: list[Allergen]
    allergen_information_complete: bool
    source: Literal["catalog", "adapted", "generated"]
    base_recipe_id: UUID | None
    plating_tips: str
    safety_warning: str = Field(min_length=1)
    language: Language


class RecipePage(Strict):
    items: list[Recipe]
    page: int
    page_size: int
    total: int


class Ingredient(Strict):
    id: UUID | None
    name: str = Field(min_length=1, max_length=120)
    quantity: float | None = Field(gt=0)
    unit: Unit | None
    expiry_date: date | None


class Budget(Strict):
    min_mad: float = Field(ge=0)
    max_mad: float = Field(ge=0)


class SuggestionRequest(Strict):
    ingredients: list[Ingredient] = Field(min_length=1, max_length=100)
    cuisine: Cuisine | None = None
    max_duration_minutes: Literal[15, 30, 45, 60, 90]
    servings: int = Field(ge=1, le=20)
    excluded_allergens: list[Allergen]
    aversions: list[str] = []
    diets: list[Diet] = []
    allow_missing_ingredients: bool = False
    budget: Budget | None = None
    equipment: list[Equipment] = []
    language: Language
    limit: int = Field(default=3, ge=1, le=3)
    exclude_recipe_ids: list[UUID] = Field(default=[], max_length=30)


class MissingIngredient(Strict):
    name: str
    quantity: float | None = Field(gt=0)
    unit: Unit | None


class RecipeSuggestion(Strict):
    recipe: Recipe
    match_score: float = Field(ge=0, le=100)
    missing_ingredients: list[MissingIngredient]
    warnings: list[str]


class SuggestionResponse(Strict):
    suggestions: list[RecipeSuggestion] = Field(max_length=3)
    warnings: list[str]
