import json
from pathlib import Path

from app.core.database import SessionLocal
from app.models import CatalogRecipe
from app.schemas.recipe import Recipe
from app.services.recipes import normalize

DATA = Path(__file__).resolve().parents[1] / "data" / "recipes.json"

with SessionLocal() as db:
    for entry in json.loads(DATA.read_text(encoding="utf-8")):
        recipe = Recipe.model_validate(entry["recipe"])
        words = [recipe.title, *(i.name for i in recipe.ingredients)]
        db.merge(
            CatalogRecipe(
                id=recipe.id,
                language=recipe.language,
                cuisine=recipe.cuisine.value,
                difficulty=recipe.difficulty,
                duration_minutes=recipe.duration_minutes,
                featured=entry["featured"],
                # "œuf" et "oeuf" sont tous deux trouvables
                search_text=" ".join(
                    [w.casefold() for w in words] + [normalize(w) for w in words]
                ),
                data=recipe.model_dump(mode="json"),
            )
        )
    db.commit()
    print("Catalogue chargé")
