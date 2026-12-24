
# Frigo SOS

Frigo SOS est une application web progressive (PWA) destinée à aider
les utilisateurs à gérer leurs ingrédients et à obtenir des suggestions
de recettes adaptées aux produits disponibles.

## Architecture technique

- Frontend : React, TypeScript et Vite
- PWA : vite-plugin-pwa
- Backend : Python et FastAPI
- Base de données : PostgreSQL
- ORM : SQLAlchemy
- Migrations : Alembic
- Stockage local navigateur : IndexedDB avec Dexie

## Prérequis

- Node.js et npm
- Python 3.14 (ou une version compatible avec les dépendances)
- Docker Desktop
- Git

## Installation

### 1. Cloner le dépôt

```bash
git clone <URL_DU_DEPOT>
cd frigo-sos
```

### 2. Configurer les variables d'environnement

Copier `.env.example` vers `.env`, puis adapter les valeurs si nécessaire.

### 3. Démarrer PostgreSQL

```bash
docker compose up -d db
```

### 4. Installer le backend

```bash
cd backend
py -3.14 -m venv .venv
```

Activer l'environnement virtuel sous Windows PowerShell :

```powershell
.\.venv\Scripts\Activate.ps1
```

Activer l'environnement virtuel sous macOS et Linux :

```
source .venv/bin/activate
```

Installer les dépendances :

```bash
pip install -r requirements.txt
```

Démarrer l'API :

```bash
uvicorn app.main:app --reload
```

API disponible à l'adresse :

<http://127.0.0.1:8000>

Documentation interactive :

<http://127.0.0.1:8000/docs>

### 5. Installer le frontend

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

Frontend disponible à l'adresse indiquée par Vite, généralement :

<http://localhost:5173>

## Vérification

Endpoint de santé :

<http://127.0.0.1:8000/health>

## Arrêter PostgreSQL

```bash
docker compose down
```

Pour supprimer également les données locales de la base :

```bash
docker compose down -v
```

Attention : cette dernière commande supprime les données PostgreSQL du volume.
