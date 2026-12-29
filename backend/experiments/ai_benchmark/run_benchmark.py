import argparse
import json
import mimetypes
import statistics
import time

from datetime import datetime, timezone

from google import genai
from google.genai import types
from pydantic import BaseModel

from config import (
    API_KEY,
    DATASET_DIR,
    RESULTS_DIR,
    RECOGNITION_CASES,
    RECOGNITION_PROMPT,
)

from metrics import evaluate_recognition


class RecognitionOutput(BaseModel):
    ingredients: list[str]


def load_cases():
    with RECOGNITION_CASES.open(
        encoding="utf-8"
    ) as file:
        return json.load(file)


def build_contents(case):
    contents = [RECOGNITION_PROMPT]

    if case["type"] == "image":

        for image_name in case["images"]:

            image_path = DATASET_DIR / image_name
            mime_type, _ = mimetypes.guess_type(image_path)

            if mime_type not in (
                "image/jpeg",
                "image/png",
                "image/webp"
            ):
                raise ValueError("Format image non supporté")

            contents.append(
                types.Part.from_bytes(
                    data=image_path.read_bytes(),
                    mime_type=mime_type
                )
            )

    elif case["type"] == "text":
        contents.append(
            "Texte à analyser : " + case["text"]
        )

    else:
        raise ValueError("Type de test inconnu")

    return contents


def evaluate_case(client, model, case):

    started_at = time.perf_counter()

    result = {
        "case_id": case["id"],
        "model": model,
        "type": case["type"],
        "expected": case["expected_ingredients"],
        "success": False
    }

    try:

        contents = build_contents(case)

        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RecognitionOutput
            )
        )

        result["latency_seconds"] = round(
            time.perf_counter() - started_at, 3
        )

        result["raw_response"] = response.text

        parsed = RecognitionOutput.model_validate_json(
            response.text or ""
        )

        evaluation = evaluate_recognition(
            case["expected_ingredients"],
            parsed.ingredients
        )

        usage = response.usage_metadata

        result.update({
            "success": True,
            "predicted": parsed.ingredients,
            "metrics": evaluation,
            "input_tokens": getattr(
                usage, "prompt_token_count", None
            ),
            "output_tokens": getattr(
                usage, "candidates_token_count", None
            ),
            "total_tokens": getattr(
                usage, "total_token_count", None
            )
        })

    except Exception as error:

        result["error_type"] = type(error).__name__
        result["error_code"] = getattr(error, "code", None)

        result["latency_seconds"] = round(
            time.perf_counter() - started_at, 3
        )

    return result


def summarize(results):

    successful = [
        r for r in results if r["success"]
    ]

    return {
        "total_cases": len(results),

        "successful_cases": len(successful),

        "failed_cases": len(results) - len(successful),

        "success_rate": round(
            len(successful) / len(results), 4
        ) if results else 0,

        "average_precision": round(
            statistics.mean(
                r["metrics"]["precision"]
                for r in successful
            ), 4
        ) if successful else None,

        "average_recall": round(
            statistics.mean(
                r["metrics"]["recall"]
                for r in successful
            ), 4
        ) if successful else None,

        "average_f1_score": round(
            statistics.mean(
                r["metrics"]["f1_score"]
                for r in successful
            ), 4
        ) if successful else None,

        "average_latency": round(
            statistics.mean(
                r["latency_seconds"]
                for r in successful
            ), 3
        ) if successful else None
    }

def validate_dataset(cases):

    missing_files = []

    for case in cases:

        if case["type"] == "image":

            for image_name in case["images"]:

                image_path = DATASET_DIR / image_name

                if not image_path.is_file():
                    missing_files.append(image_name)

    if missing_files:

        print("Fichiers manquants :")

        for file in missing_files:
            print(f"- {file}")

        raise FileNotFoundError(
            "Le dataset contient des images introuvables."
        )

    print("Dataset validation: OK")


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

    cases = load_cases()
    validate_dataset(cases)

    if args.limit:
        cases = cases[:args.limit]

    all_results = []
    summaries = {}

    RESULTS_DIR.mkdir(
        parents=True,
        exist_ok=True
    )
    timestamp = datetime.now(
    timezone.utc
    ).strftime("%Y%m%d_%H%M%S")

    checkpoint_file = (
        RESULTS_DIR / f"checkpoint_{timestamp}.jsonl"
    )

    for model in args.models:

        print(f"\nTesting : {model}")

        model_results = []

        for case in cases:

            result = evaluate_case(
                client, model, case
            )

            model_results.append(result)
            all_results.append(result)
            with checkpoint_file.open(
                "a", encoding="utf-8"
            ) as file:
                file.write(
                    json.dumps(result, ensure_ascii=False) + "\n"
                )

            if result["success"]:
                print(
                    f"{case['id']} | "
                    f"F1={result['metrics']['f1_score']} | "
                    f"{result['latency_seconds']}s"
                )
            else:
                print(
                    f"{case['id']} | ERROR | "
                    f"{result['error_type']} | "
                    f"{result['error_code']}"
                )

        summaries[model] = summarize(model_results)

    timestamp = datetime.now(
        timezone.utc
    ).strftime("%Y%m%d_%H%M%S")

    output_file = (
        RESULTS_DIR / f"benchmark_{timestamp}.json"
    )

    report = {
        "timestamp_utc": timestamp,
        "summaries": summaries,
        "results": all_results
    }

    with output_file.open(
        "w", encoding="utf-8"
    ) as file:
        json.dump(
            report,
            file,
            indent=2,
            ensure_ascii=False
        )

    print("\n========== SUMMARY ==========")

    print(json.dumps(
        summaries,
        indent=2,
        ensure_ascii=False
    ))

    print(f"\nResults saved in : {output_file}")


if __name__ == "__main__":
    main()