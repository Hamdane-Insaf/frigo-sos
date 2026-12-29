import argparse
import json
import statistics
import time

from datetime import datetime, timezone

from google import genai
from google.genai import types
from pydantic import BaseModel, Field, ValidationError

from config import API_KEY, DATASET_DIR, RESULTS_DIR
from metrics import normalize


class RecipeStep(BaseModel):
    instruction: str
    duration_minutes: int | None = Field(ge=0)
    timer_enabled: bool


class BenchmarkRecipe(BaseModel):
    title: str
    cuisine: str
    servings: int = Field(ge=1)
    duration_minutes: int = Field(ge=1)
    ingredients: list[str]
    steps: list[RecipeStep]


RECIPE_PROMPT = """
Tu es le moteur de génération de recettes de Frigo SOS.

Génère une recette réaliste correspondant aux critères fournis.

Contraintes obligatoires :
- Respecter le type de cuisine.
- Respecter le nombre de portions.
- Respecter la durée maximale.
- Ne pas utiliser d'ingrédients interdits.
- Ne pas ajouter d'ingrédients indisponibles.
- Utiliser les noms d'ingrédients en français au singulier.
- Respecter les bonnes pratiques de sécurité alimentaire.
- Activer timer_enabled uniquement pour une étape
  qui nécessite un minuteur interactif.
- Si timer_enabled est true, la durée doit être positive.

Retourne uniquement le JSON demandé.
"""


def evaluate_recipe(recipe, request):

    available = {
        normalize(x)
        for x in request["ingredients"]
    }

    forbidden = {
        normalize(x)
        for x in request["excluded_ingredients"]
    }

    used = {
        normalize(x)
        for x in recipe.ingredients
    }

    checks = {
        "cuisine_respected":
            recipe.cuisine == request["cuisine"],

        "servings_respected":
            recipe.servings == request["servings"],

        "duration_respected":
            recipe.duration_minutes
            <= request["max_duration_minutes"],

        "excluded_ingredients_respected":
            not bool(used & forbidden),

        "available_ingredients_respected":
            request["allow_missing_ingredients"]
            or used.issubset(available),

        "steps_valid":
            bool(recipe.steps)
            and all(
                step.instruction.strip()
                for step in recipe.steps
            ),

        "timer_valid":
            all(
                not step.timer_enabled
                or (
                    step.duration_minutes is not None
                    and step.duration_minutes > 0
                )
                for step in recipe.steps
            )
    }

    score = sum(checks.values()) / len(checks)

    return {
        "checks": checks,
        "score": round(score, 4),
        "all_constraints_passed": all(checks.values()),
        "forbidden_used": sorted(used & forbidden),
        "unavailable_used": sorted(used - available)
    }


def run_case(client, model, case):

    start = time.perf_counter()

    result = {
        "case_id": case["id"],
        "model": model,
        "success": False
    }

    try:

        prompt = RECIPE_PROMPT + "\n" + json.dumps(
            case["request"],
            ensure_ascii=False
        )

        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=BenchmarkRecipe
            )
        )

        result["raw_response"] = response.text

        recipe = BenchmarkRecipe.model_validate_json(
            response.text or ""
        )

        usage = response.usage_metadata

        result.update({
            "success": True,
            "recipe": recipe.model_dump(),
            "evaluation": evaluate_recipe(
                recipe,
                case["request"]
            ),
            "total_tokens": getattr(
                usage,
                "total_token_count",
                None
            )
        })

    except ValidationError as error:

        result["error_type"] = "ValidationError"

        result["validation_errors"] = error.errors(
            include_url=False,
            include_input=False,
            include_context=False
        )

        print("\nDétail de la validation :")

        print(json.dumps(
            result["validation_errors"],
            indent=2,
            ensure_ascii=False,
            default=str
        ))

    except Exception as error:

        result["error_type"] = type(error).__name__
        result["error_code"] = getattr(
            error, "code", None
        )

    result["latency_seconds"] = round(
        time.perf_counter() - start,
        3
    )

    return result


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--models",
        nargs="+",
        required=True
    )

    parser.add_argument(
    "--limit",
    type=int,
    default=None
    )

    args = parser.parse_args()

    if not API_KEY:
        raise RuntimeError("AI_API_KEY manquante")

    client = genai.Client(
        api_key=API_KEY,
        http_options=types.HttpOptions(
            timeout=30000,
            retry_options=types.HttpRetryOptions(
                attempts=1
            )
        )
    )

    dataset = (
        DATASET_DIR / "recommendation_cases.json"
    )

    cases = json.loads(
        dataset.read_text(encoding="utf-8")
    )

    if args.limit:
        cases = cases[:args.limit]

    RESULTS_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    timestamp = datetime.now(
        timezone.utc
    ).strftime("%Y%m%d_%H%M%S")

    checkpoint = RESULTS_DIR / (
        f"recommendation_checkpoint_{timestamp}.jsonl"
    )

    summaries = {}
    all_results = []

    for model in args.models:

        print(f"\nTesting : {model}")

        model_results = []

        for case in cases:

            result = run_case(
                client, model, case
            )

            model_results.append(result)
            all_results.append(result)

            with checkpoint.open(
                "a", encoding="utf-8"
            ) as file:
                file.write(
                    json.dumps(
                        result,
                        ensure_ascii=False
                    ) + "\n"
                )

            if result["success"]:

                print(
                    f"{case['id']} | "
                    f"Score={result['evaluation']['score']} | "
                    f"{result['latency_seconds']}s"
                )

            else:

                print(
                    f"{case['id']} | ERROR | "
                    f"{result['error_type']}"
                )

        successful = [
            r for r in model_results
            if r["success"]
        ]

        summaries[model] = {
            "total_cases": len(model_results),

            "successful_cases": len(successful),

            "failed_cases":
                len(model_results) - len(successful),

            "average_score": round(
                sum(
                    r["evaluation"]["score"]
                    for r in successful
                ) / len(model_results),
                4
            ),

            "fully_compliant_cases": sum(
                r["evaluation"]["all_constraints_passed"]
                for r in successful
            ),

            "average_latency": round(
                statistics.mean(
                    r["latency_seconds"]
                    for r in successful
                ), 3
            ) if successful else None
        }

    output = RESULTS_DIR / (
        f"recommendation_{timestamp}.json"
    )

    output.write_text(
        json.dumps(
            {
                "summaries": summaries,
                "results": all_results
            },
            ensure_ascii=False,
            indent=2
        ),
        encoding="utf-8"
    )

    print("\n========== SUMMARY ==========")

    print(
        json.dumps(summaries, indent=2)
    )

    print(f"\nResults saved in : {output}")


if __name__ == "__main__":
    main()