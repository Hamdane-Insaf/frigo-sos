from app.ai.recipes import AIUnavailable


class AIProviderError(Exception):
    pass


def parse_text(text: str, language: str) -> dict:
    raise AIUnavailable("Partie IA non implémentée")


def recognize_images(images: list[tuple[bytes, str]], language: str) -> dict:
    raise AIUnavailable("Partie IA non implémentée")
