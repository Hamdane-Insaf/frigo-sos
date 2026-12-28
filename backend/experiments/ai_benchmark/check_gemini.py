import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai


ROOT_DIR = Path(__file__).resolve().parents[3]

load_dotenv(ROOT_DIR / ".env")

api_key = os.getenv("AI_API_KEY")

if not api_key:
    raise RuntimeError("Clé API Gemini manquante dans .env")

client = genai.Client(api_key=api_key)

print("Connexion à Gemini API...")
print("\nModèles disponibles :\n")

for model in client.models.list():
    if "generateContent" in (model.supported_actions or []):
        print(model.name)

print("\nVérification terminée.")