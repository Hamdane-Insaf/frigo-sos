# Frigo SOS : Backend

## 1. Installation

Depuis le dossier `backend/` :

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 2. Configuration

Créer le fichier `.env` dans `frigo-sos/` (un niveau au-dessus de `backend/`) :

```env
DATABASE_URL=postgresql+psycopg://utilisateur:motdepasse@localhost:5432/frigo_sos
AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=votre-cle
AI_MODEL=nom-du-modele
REQUEST_LIMIT=5
LIMIT_WINDOW_HOURS=24
SESSION_HOURS=24
CORS_ORIGINS=["http://localhost:5173"]
```

Ne jamais envoyer `.env` sur Git.

La base `frigo_sos` doit exister et PostgreSQL doit être démarré :

```bash
docker compose up -d db
```

## 3. Migrations (Alembic)

Une migration est un fichier Python qui décrit un changement dans la base.
Les migrations sont dans `migrations/versions/`.

### Cas A : installer le projet ou récupérer les changements (`git pull`)

Les fichiers de migration existent déjà, il suffit de les appliquer :

```bash
alembic upgrade head
```

### Cas B : vous avez ajouté ou modifié un modèle

1. Pour un nouveau modèle, l'importer dans `app/models/__init__.py`.
2. Générer la migration :

```bash
alembic revision --autogenerate -m "description du changement"
```

1. **Relire le fichier généré.** `upgrade()` doit contenir les changements
   attendus. Attention : une colonne renommée est vue comme une suppression
   suivie d'un ajout, ce qui fait perdre les données.
2. Appliquer la migration :

```bash
alembic upgrade head
```

1. Ajouter le fichier de migration à Git avec le modèle.

### Commandes utiles

| Commande | Rôle |
| --- | --- |
| `alembic current` | Version actuelle de la base |
| `alembic history` | Liste des migrations |
| `alembic downgrade -1` | Annuler la dernière migration (perte de données possible) |

### À éviter

- Supprimer ou modifier une migration déjà partagée avec l'équipe.
- Lancer `revision --autogenerate` juste pour installer le projet.

## 4. Lancer le serveur

```bash
uvicorn app.main:app --reload
```

- Documentation : <http://127.0.0.1:8000/docs>
- État du service : <http://127.0.0.1:8000/health>
