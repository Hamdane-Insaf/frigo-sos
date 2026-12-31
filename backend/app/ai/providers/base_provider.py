from abc import ABC, abstractmethod
from collections.abc import Sequence

from pydantic import BaseModel


ImageInput = tuple[bytes, str]


class BaseProvider(ABC):

    @abstractmethod
    def generate_json(
        self,
        *,
        prompt: str,
        response_schema: type[BaseModel],
        images: Sequence[ImageInput] = (),
    ) -> str:
        """Generate a structured JSON response."""

        raise NotImplementedError