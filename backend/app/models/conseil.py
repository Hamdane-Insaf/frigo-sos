from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class FicheConseil(Base):
    __tablename__ = "fiches_conseil"

    id: Mapped[int] = mapped_column(primary_key=True)
    categorie: Mapped[str] = mapped_column(String(30))
    texte_francais: Mapped[str] = mapped_column(Text)
    texte_arabe: Mapped[str] = mapped_column(Text)
