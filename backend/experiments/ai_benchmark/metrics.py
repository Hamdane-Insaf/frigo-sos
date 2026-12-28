import unicodedata


def normalize(value: str) -> str:

    value = value.strip().lower()

    value = unicodedata.normalize("NFKD", value)

    value = "".join(
        char for char in value
        if not unicodedata.combining(char)
    )

    aliases = {
        "pate": "pates",
    }

    return aliases.get(value, value)


def evaluate_recognition(
    expected: list[str],
    predicted: list[str]
) -> dict:

    expected_set = {normalize(x) for x in expected}
    predicted_set = {normalize(x) for x in predicted}

    tp = len(expected_set & predicted_set)
    fp = len(predicted_set - expected_set)
    fn = len(expected_set - predicted_set)

    if not expected_set and not predicted_set:
        precision = recall = f1 = 1.0
    else:
        precision = tp / (tp + fp) if tp + fp else 0.0
        recall = tp / (tp + fn) if tp + fn else 0.0

        f1 = (
            2 * precision * recall / (precision + recall)
            if precision + recall else 0.0
        )

    return {
        "true_positives": tp,
        "false_positives": fp,
        "false_negatives": fn,
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1_score": round(f1, 4),
        "correct": sorted(expected_set & predicted_set),
        "missing": sorted(expected_set - predicted_set),
        "unexpected": sorted(predicted_set - expected_set),
    }