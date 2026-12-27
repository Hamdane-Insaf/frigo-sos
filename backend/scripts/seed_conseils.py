import json
from pathlib import Path

from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import FicheConseil
from app.schemas.conseil import ConseilCreate

DATA = Path(__file__).resolve().parents[1] / "data" / "conseils.json"


def main() -> None:
    # Valide tout le fichier avant de toucher à la base
    conseils = [
        ConseilCreate.model_validate(item)
        for item in json.loads(DATA.read_text(encoding="utf-8"))
    ]

    with SessionLocal() as db:
        existants = set(db.scalars(select(FicheConseil.texte_francais)))
        ajoutes = 0

        for conseil in conseils:
            if conseil.texte_francais in existants:
                continue
            db.add(FicheConseil(**conseil.model_dump()))
            existants.add(conseil.texte_francais)
            ajoutes += 1

        db.commit()

    print(f"{ajoutes} conseil(s) ajouté(s)")


if __name__ == "__main__":
    main()
