from app.schemas.recipe import Recipe, SuggestionRequest, SuggestionResponse
from app.ai.exceptions import AIUnavailable


def generate_suggestions(
    request: SuggestionRequest, candidates: list[Recipe]
) -> SuggestionResponse | dict:
    raise AIUnavailable("Partie AI non implémentée")
