from enum import Enum
from pydantic import BaseModel


class Cuisine(str, Enum):
    moroccan = "moroccan"
    spanish = "spanish"
    italian = "italian"
    french = "french"
    asian = "asian"
    lebanese = "lebanese"
    other = "other"


class CuisineItem(BaseModel):
    code: Cuisine
    label: str
