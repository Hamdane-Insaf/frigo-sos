import os
from pathlib import Path

from dotenv import load_dotenv


BENCHMARK_DIR = Path(__file__).resolve().parent
ROOT_DIR = BENCHMARK_DIR.parents[2]

DATASET_DIR = BENCHMARK_DIR / "dataset"
RESULTS_DIR = BENCHMARK_DIR / "results"

RECOGNITION_CASES = DATASET_DIR / "recognition_cases.json"

load_dotenv(ROOT_DIR / ".env")

API_KEY = os.getenv("AI_API_KEY")

RECOGNITION_PROMPT = """
Tu es le module de reconnaissance alimentaire de Frigo SOS.

Ta mission est d'identifier les aliments présents
dans les images ou le texte fournis.

Règles strictes :

1. Identifie uniquement les aliments réellement visibles
   ou explicitement mentionnés dans le texte.
2. N'invente jamais le contenu des emballages fermés
   dont les étiquettes sont illisibles.
3. Utilise des noms génériques en français, au singulier.
4. Ignore les marques commerciales.
5. Ne déduis pas les ingrédients cachés des plats préparés.
6. Ne répète pas les ingrédients.
7. Ignore les objets non alimentaires.
8. Analyse toutes les images fournies.
9. Si aucun aliment n'est identifiable, retourne une liste vide.

Retourne uniquement le JSON suivant :

{
    "ingredients": ["tomate", "oeuf", "oignon"]
}
"""