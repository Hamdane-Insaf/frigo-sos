class AIUnavailable(Exception):
    """Raised when the AI service is unavailable."""

    pass


class AIProviderError(Exception):
    """Raised when the AI provider returns an invalid response
    or encounters an execution error."""

    pass