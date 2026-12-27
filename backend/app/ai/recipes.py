from app.schemas.recipe import Recipe, SuggestionRequest, SuggestionResponse


class AIUnavailable(Exception):
    pass


def generate_suggestions(
    request: SuggestionRequest, candidates: list[Recipe]
) -> SuggestionResponse | dict:
    raise AIUnavailable("Partie AI non implémentée")
