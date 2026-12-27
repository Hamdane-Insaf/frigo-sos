from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

Categorie = Literal["SANTE", "CONSERVATION", "INGREDIENT", "ASTUCE"]


class ConseilCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    categorie: Categorie
    texte_francais: str = Field(min_length=5, max_length=500)
    texte_arabe: str = Field(min_length=5, max_length=500)


class ConseilCreated(BaseModel):
    id: int


class ConseilOut(BaseModel):
    categorie: Categorie
    texte: str
