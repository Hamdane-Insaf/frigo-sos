#!/usr/bin/env bash
set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$BACKEND_DIR/../.env"
JSON_FILE="$BACKEND_DIR/data/conseils.json"

# Read DATABASE_URL from .env
DB_URL="$(grep -E '^DATABASE_URL=' "$ENV_FILE" | cut -d= -f2- | tr -d "\"'\r")"
# psql doesn't understand the "+psycopg" part
DB_URL="${DB_URL/postgresql+psycopg/postgresql}"

psql "$DB_URL" -v ON_ERROR_STOP=1 -v data="$(cat "$JSON_FILE")" <<'SQL'
INSERT INTO fiches_conseil (categorie, texte_francais, texte_arabe)
SELECT j.categorie, j.texte_francais, j.texte_arabe
FROM json_to_recordset(:'data'::json)
     AS j(categorie text, texte_francais text, texte_arabe text)
WHERE NOT EXISTS (
    SELECT 1 FROM fiches_conseil f WHERE f.texte_francais = j.texte_francais
);
SQL
