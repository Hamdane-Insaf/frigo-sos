# Frigo SOS — Dictionnaire de données

**Version 0.2.0-draft · 26 décembre 2026 · À valider**

Référence : `openapi.yaml` de même version. Noms de champs JSON en snake_case, codes stables en anglais, libellés traduits. UUID chaînes ; null explicite distinct de champ omis. Les valeurs, limites et codes proposés ne constituent pas une implémentation.

## Périmètre du contrat commun

Base : `http://localhost:8000/api` (aucun préfixe v1). Les routes reprises du contrat backend (CONTRAT.pdf, sections 1–2) sont `POST /sessions`, `GET /sessions/me` et `GET /conseil-du-jour`. Les routes IA et catalogue restent des propositions à valider ; elles n’ont pas été testées en exécution.

| Méthode | Route relative | Authentification |
|---|---|---|
| POST | /sessions | Non |
| GET | /sessions/me | Bearer |
| GET | /conseil-du-jour | Non |
| POST | /ai/ingredients/recognize | Bearer |
| POST | /ai/ingredients/parse-text | Bearer |
| POST | /recipes/suggestions | Bearer |
| GET | /recipes | Non |
| GET | /recipes/discover | Non |
| GET | /recipes/{id} | Non |
| GET | /cuisines | Non |

Le backend reçoit `Authorization: Bearer <token>` pour les routes protégées. La session anonyme n’est pas un compte utilisateur. Le frontend conserve le jeton côté appareil, sans le journaliser ni le mettre dans l’URL. Durée et quota configurables : actuellement 24 h et 5 demandes IA/24 h selon le README. Le décompte par demande utilisateur (pas par appel interne) est proposé, à valider ; les GET catalogue ne consomment pas le quota IA. Les noms anglais du contrat IA restent inchangés ; l’API déjà développée du conseil utilise les champs français.

## 1. Schémas partagés

### Language

Langue de la réponse ; ar = arabe, variante à valider.

Valeurs : string ; fr, ar.

### Cuisine

Codes techniques proposés ; libellés traduits côté UI.

Valeurs : string ; moroccan, spanish, italian, french, asian, lebanese, other.

### Difficulty

Difficulté.

Valeurs : string ; easy, medium, hard.

### Source

Origine de la recette.

Valeurs : string ; catalog, adapted, generated.

### Unit

Unités normalisées ; conversion seulement entre unités compatibles.

Valeurs : string ; g, kg, ml, l, piece, tsp, tbsp.

### Diet

Régimes déclarés ; aucune promesse médicale.

Valeurs : string ; vegetarian, no_pork, halal, gluten_free, lactose_free, light.

### Allergen

Codes d’exclusion proposés ; taxonomie à valider.

Valeurs : string ; gluten, crustaceans, egg, fish, peanut, soy, milk, tree_nuts, celery, mustard, sesame, sulfites, lupin, molluscs.

### Equipment

Équipement accessible ; liste initiale proposée.

Valeurs : string ; oven, microwave, stovetop, blender.

### Ingredient

Ingrédient confirmé par l’utilisateur avant la recommandation ; quantité et unité toutes deux nulles si inconnues.

| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `id` | string (uuid) ou null | Oui | — | ID du référentiel, null si non reconnu. |
| `name` | string | Oui | minLength=1, maxLength=120 | Nom affiché ou saisi. |
| `quantity` | number ou null | Oui | minimum=0, exclusiveMinimum=true | Quantité disponible ; null si inconnue. |
| `unit` | string ou null ; g, kg, ml, l, piece, tsp, tbsp | Oui | — | Unités normalisées ; conversion seulement entre unités compatibles. |
| `expiry_date` | string (date) ou null | Oui | — | Date limite déclarée par l’utilisateur ; jamais déduite de la photo. |

### DetectedIngredient

Candidat issu du modèle ; jamais un stock confirmé.

| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `id` | string (uuid) ou null | Oui | — | ID du référentiel ou null. |
| `name` | string | Oui | minLength=1, maxLength=120 | Nom candidat. |
| `quantity` | number ou null | Oui | minimum=0, exclusiveMinimum=true | Estimation éventuelle, à confirmer. |
| `unit` | string ou null ; g, kg, ml, l, piece, tsp, tbsp | Oui | — | Unités normalisées ; conversion seulement entre unités compatibles. |
| `requires_confirmation` | boolean ; True | Oui | — | Toujours true pour une détection photo. |

### RecognitionResponse



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `ingredients` | array<DetectedIngredient> | Oui | — | Candidats dédupliqués. |
| `warnings` | array<string> | Oui | — | Ex. BLURRY_IMAGE, NO_INGREDIENTS, UNKNOWN_ITEM. |

### TextRecognitionRequest



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `text` | string | Oui | minLength=1, maxLength=2000 | Liste libre des ingrédients. |
| `language` | Language | Oui | — | Voir schéma référencé. |

### RecipeIngredient



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `id` | string (uuid) ou null | Oui | — | ID du référentiel ou null. |
| `name` | string | Oui | minLength=1 | Nom de l’ingrédient. |
| `quantity_per_serving` | number | Oui | minimum=0, exclusiveMinimum=true | Quantité par personne. |
| `unit` | Unit | Oui | — | Voir schéma référencé. |
| `is_optional` | boolean | Oui | — | Ingrédient facultatif. Une allergie reste éliminatoire même si facultatif. |

### RecipeStep



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `position` | integer | Oui | minimum=1 | Ordre à partir de 1. |
| `instruction` | string | Oui | minLength=1 | Instruction traduite. |
| `duration_minutes` | integer ou null | Oui | minimum=0 | Durée indicative ; null si non chronométrée. |
| `temperature_celsius` | number ou null | Oui | — | Température de cuisson éventuelle ; null si non applicable. |

### Recipe



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `id` | string (uuid) | Oui | — | UUID stable du catalogue ou UUID éphémère fourni par le serveur. |
| `title` | string | Oui | minLength=1 | Titre traduit. |
| `description` | string | Oui | — | Description courte. |
| `image_url` | string ou null | Oui | — | URL HTTPS ou chemin relatif au serveur ; null = illustration locale de remplacement. |
| `cuisine` | Cuisine | Oui | — | Voir schéma référencé. |
| `difficulty` | Difficulty | Oui | — | Voir schéma référencé. |
| `prep_minutes` | integer | Oui | minimum=0 | Préparation. |
| `cook_minutes` | integer | Oui | minimum=0 | Cuisson. |
| `duration_minutes` | integer | Oui | minimum=1 | Durée totale estimée, incluant attente ; cohérente avec les étapes. |
| `servings` | integer | Oui | minimum=1, maximum=20 | Nombre de portions affichées. |
| `ingredients` | array<RecipeIngredient> | Oui | minItems=1 | Quantités de référence par personne. |
| `steps` | array<RecipeStep> | Oui | minItems=1 | Étapes ordonnées. |
| `allergens` | array<Allergen> | Oui | uniqueItems=true | Allergènes identifiés ; liste non exhaustive en cas d’incertitude. |
| `allergen_information_complete` | boolean | Oui | — | False si composition inconnue ; ne garantit jamais l’absence de traces. |
| `source` | Source | Oui | — | Voir schéma référencé. |
| `base_recipe_id` | string (uuid) ou null | Oui | — | ID du catalogue pour une adaptation ; null sinon. |
| `plating_tips` | string | Oui | — | Dressage. |
| `safety_warning` | string | Oui | minLength=1 | Avertissement alimentaire à afficher. |
| `language` | Language | Oui | — | Voir schéma référencé. |

### RecipePage



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `items` | array<Recipe> | Oui | — | Recettes du catalogue. |
| `page` | integer | Oui | minimum=1 | Page à partir de 1. |
| `page_size` | integer | Oui | minimum=1, maximum=50 | Taille demandée. |
| `total` | integer | Oui | minimum=0 | Nombre de résultats filtrés. |

### Budget



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `min_mad` | number | Oui | minimum=0 | Budget minimal indicatif. |
| `max_mad` | number | Oui | minimum=0 | Budget maximal indicatif ; doit être >= min_mad. |

### SuggestionRequest

Champs omis : cuisine/budget = null ; aversions/diets/equipment/exclude_recipe_ids = [] ; allow_missing_ingredients = false ; limit = 3.

| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `ingredients` | array<Ingredient> | Oui | minItems=1, maxItems=100 | Liste confirmée, photo ou texte. |
| `cuisine` | string ou null ; moroccan, spanish, italian, french, asian, lebanese, other | Non | — | Codes techniques proposés ; libellés traduits côté UI. |
| `max_duration_minutes` | integer ; 15, 30, 45, 60, 90 | Oui | — | Temps choisi selon F4. |
| `servings` | integer | Oui | minimum=1, maximum=20 | Portions. |
| `excluded_allergens` | array<Allergen> | Oui | uniqueItems=true | Exclusions strictes. |
| `aversions` | array<string> | Non | — | Aversions. |
| `diets` | array<Diet> | Non | uniqueItems=true | Régimes demandés. |
| `allow_missing_ingredients` | boolean | Non | default=false | Autoriser des achats complémentaires. |
| `budget` | object ou null | Non | — | Budget indicatif pour les achats complémentaires. null = non renseigné. |
| `equipment` | array<Equipment> | Non | uniqueItems=true | Matériel disponible si renseigné. |
| `language` | Language | Oui | — | Voir schéma référencé. |
| `limit` | integer | Non | minimum=1, maximum=3, default=3 | Nombre de propositions souhaité. |
| `exclude_recipe_ids` | array<string (uuid)> | Non | maxItems=30 | Pour Autre idée. |

budget, si non null : min_mad, max_mad (nombre >= 0), max_mad >= min_mad.

### MissingIngredient



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `name` | string | Oui | — | Ingrédient manquant ou quantité insuffisante. |
| `quantity` | number ou null | Oui | minimum=0, exclusiveMinimum=true | Quantité manquante si connue. |
| `unit` | string ou null ; g, kg, ml, l, piece, tsp, tbsp | Oui | — | Unités normalisées ; conversion seulement entre unités compatibles. |

### RecipeSuggestion



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `recipe` | Recipe | Oui | — | Voir schéma référencé. |
| `match_score` | number | Oui | minimum=0, maximum=100 | Score de couverture des ingrédients requis, 0–100 ; pas une garantie de faisabilité. |
| `missing_ingredients` | array<MissingIngredient> | Oui | — | Achats nécessaires ; quantité inconnue autorisée. |
| `warnings` | array<string> | Oui | — | Ex. QUANTITY_UNCONFIRMED, BUDGET_UNVERIFIED. |

### SuggestionResponse



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `suggestions` | array<RecipeSuggestion> | Oui | maxItems=3 | 0 à 3 résultats validés. |
| `warnings` | array<string> | Oui | — | Ex. NO_MATCH, AI_UNAVAILABLE, PARTIAL_RESULTS. |

### CuisineItem



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `code` | Cuisine | Oui | — | Voir schéma référencé. |
| `label` | string | Oui | — | Libellé dans la langue demandée. |

### Advice

Format public du Conseil du jour. Requête : GET /conseil-du-jour?langue=fr (fr ou ar).

| Champ | Type | Requis | Sens |
|---|---|---|---|
| `categorie` | string | Oui | Code catégorie backend, ex. CONSERVATION ; liste complète à confirmer. |
| `texte` | string | Oui | Conseil traduit. |

### SessionCreateRequest

| Champ | Type | Requis | Sens |
|---|---|---|---|
| `device_id` | string (UUID) | Oui | Identifiant local stable de l’appareil. |

### SessionResponse

| Champ | Type | Requis | Sens |
|---|---|---|---|
| `token` | string | Oui | Jeton opaque de session, pas nécessairement un JWT. |
| `remaining` | integer >= 0 | Oui | Nombre de demandes IA encore autorisées. |

### SessionQuota

| Champ | Type | Requis | Sens |
|---|---|---|---|
| `remaining` | integer >= 0 | Oui | Quota restant, lu par GET /sessions/me. |

### LegacyError

| Champ | Type | Requis | Sens |
|---|---|---|---|
| `detail` | string | Oui | Format documenté du backend pour le quota 429 ; usage pour 401/502 proposé, à confirmer. |

Le contrat maintient les autres erreurs proposées sous l’enveloppe Error. Les formats exacts des erreurs des routes préexistantes non documentées restent à confirmer, de même que l’en-tête Retry-After.

### ErrorDetail



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `code` | string | Oui | — | Code stable pour le frontend. |
| `message` | string | Oui | — | Texte explicatif sans secret. |
| `field` | string ou null | Oui | — | Champ concerné ou null. |

### Error



| Champ | Type | Requis | Contraintes | Sens |
|---|---|---|---|---|
| `error` | object | Oui | — | Voir schéma référencé. |

Objet error : code (string), message (string), details (ErrorDetail[]), request_id (string), tous requis.

## 2. Sémantique et invariants transversaux

- Une photo fournit des candidats, jamais un inventaire confirmé. Le référentiel normalise les alias FR/AR ; un ID null signifie non reconnu. Quantités estimées et dates inconnues doivent être confirmées ; ne jamais inventer une date.

- quantity et unit sont renseignés ensemble ou tous deux null. Les dates sont ISO 8601 (YYYY-MM-DD). Les unités non compatibles ne sont pas converties automatiquement.

- Le score est un ratio de présence des ingrédients requis hors basiques autorisés ; si quantité connue, signaler les insuffisances. Il ne certifie ni sécurité ni disponibilité. Un allergène exclu ou une composition incertaine avec allergie déclarée bloque la suggestion ; vérifier aussi instructions et substitutions. Les traces restent à vérifier par l’utilisateur.

- Recettes : duration_minutes >= prep_minutes + cook_minutes si séquentiels ; étapes ordonnées ; durée limite vérifiée. Recalcul local : quantité affichée = quantity_per_serving × servings ; temps de cuisson à vérifier si portions changent fortement. Budget non vérifiable : ne pas annoncer son respect ; avertissement ou absence de résultat selon règle à valider.

- source=catalog : ID persistant et base_recipe_id=null. source=adapted : nouvel UUID et base_recipe_id valide. source=generated : nouvel UUID, base_recipe_id=null. Sauvegarder l’objet entier dans IndexedDB pour les recettes non catalogue. GET détail ne renvoie que le catalogue.

- image_url nullable ; aucune URL inventée par le modèle. Image de remplacement locale clairement illustrative. Les médias catalogue doivent être autorisés et reliés à une source.

- language fr/ar ; les valeurs techniques ne changent jamais de langue. Arabe standard/darija et disponibilité des traductions à valider.

## 3. Persistance et interfaces locales (hors contrat HTTP)

| Store Dexie proposé | Clé | Champs |
|---|---|---|
| profile | id (singleton local) | language, diets, excluded_allergens, aversions, equipment, cuisine, budget, theme |
| inventory | local_id (UUID) | ingredient (Ingredient), updated_at (ISO 8601), local_id |
| saved_recipes | recipe_id | recipe (Recipe complet), saved_at, is_favorite |
| history | entry_id (UUID) | recipe (Recipe complet), viewed_at |
| shopping_list | local_id | name, quantity, unit, checked |

Ces stores sont proposés ; définir la version Dexie, les migrations et les opérations CRUD du service frontend. IndexedDB persiste entre sessions mais peut être effacé : aucune sauvegarde multi-appareils sans compte. Ne pas stocker les clés IA ni les photos par défaut.

PostgreSQL : cuisines, ingredients, ingredient_aliases, ingredient_allergens, recipes, recipe_translations, recipe_ingredients, recipe_steps, recipe_step_translations, advice, advice_translations ; modèles SQLAlchemy et migrations Alembic sous responsabilité backend. Pas de profils personnels persistés en mode invité ; le backend conserve les données techniques nécessaires aux sessions et aux quotas selon sa propre politique, à confirmer. Les photos temporaires et critères transmis ne sont pas des données catalogue.

## 4. Exemples JSON (fictifs)

### Réponse reconnaissance

```json

{
  "ingredients": [
    {
      "id": null,
      "name": "tomate",
      "quantity": null,
      "unit": null,
      "requires_confirmation": true
    },
    {
      "id": null,
      "name": "œuf",
      "quantity": 3,
      "unit": "piece",
      "requires_confirmation": true
    }
  ],
  "warnings": []
}

```

### Requête suggestions

```json

{
  "ingredients": [
    {
      "id": null,
      "name": "tomate",
      "quantity": 2,
      "unit": "piece",
      "expiry_date": null
    },
    {
      "id": null,
      "name": "œuf",
      "quantity": 4,
      "unit": "piece",
      "expiry_date": null
    }
  ],
  "cuisine": "moroccan",
  "max_duration_minutes": 30,
  "servings": 2,
  "excluded_allergens": [
    "peanut"
  ],
  "diets": [],
  "allow_missing_ingredients": false,
  "language": "fr",
  "limit": 3
}

```

### Réponse suggestions

```json

{
  "suggestions": [
    {
      "recipe": {
        "id": "0b0b2200-1111-4222-8333-123456789001",
        "title": "Œufs à la tomate",
        "description": "Plat simple à la poêle.",
        "image_url": null,
        "cuisine": "moroccan",
        "difficulty": "easy",
        "prep_minutes": 5,
        "cook_minutes": 15,
        "duration_minutes": 20,
        "servings": 2,
        "ingredients": [
          {
            "id": null,
            "name": "tomate",
            "quantity_per_serving": 1,
            "unit": "piece",
            "is_optional": false
          },
          {
            "id": null,
            "name": "œuf",
            "quantity_per_serving": 2,
            "unit": "piece",
            "is_optional": false
          }
        ],
        "steps": [
          {
            "position": 1,
            "instruction": "Préparer les tomates.",
            "duration_minutes": 5,
            "temperature_celsius": null
          },
          {
            "position": 2,
            "instruction": "Cuire les tomates, puis ajouter les œufs et terminer la cuisson.",
            "duration_minutes": 15,
            "temperature_celsius": null
          }
        ],
        "allergens": [
          "egg"
        ],
        "allergen_information_complete": true,
        "source": "catalog",
        "base_recipe_id": null,
        "plating_tips": "Servir chaud.",
        "safety_warning": "Vérifiez les ingrédients, les emballages et les conditions de conservation avant de cuisiner.",
        "language": "fr"
      },
      "match_score": 100,
      "missing_ingredients": [],
      "warnings": []
    }
  ],
  "warnings": []
}

```

### Erreur HTTP 422

```json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Champs non conformes.",
    "details": [],
    "request_id": "req-demo-001"
  }
}

```

### Exemples ajoutés (fictifs)

```json
{"device_id":"3fa85f64-5717-4562-b3fc-2c963f66afa6"}
```

Réponse 201 (création de session) :

```json
{"token":"exemple-jeton-fictif","remaining":5}
```

Réponse 200 (quota) :

```json
{"remaining":4}
```

Réponse 200 (conseil) :

```json
{"categorie":"CONSERVATION","texte":"Conservez les herbes fraîches dans un linge humide."}
```

Réponse 429 (quota) :

```json
{"detail":"Limite de requêtes atteinte"}
```

## 5. Gouvernance

OpenAPI est la référence de contrat à valider avant développement. Pydantic et les routes FastAPI doivent s’y conformer ; comparer ensuite /openapi.json et le contrat versionné en CI. Générer les types TS depuis le YAML (p. ex. openapi-typescript) et ne pas les dupliquer à la main. Les changements incompatibles nécessitent accord et mise à jour de version. Aucun contrat n’est présenté comme exécuté.

Points à arbitrer : nommage anglais des routes et données IA vs proposition backend, retour immédiat de recettes complètes vs propositions résumées suivies de POST /ai/recipes/detail, format universel des erreurs et intégration des quotas. GET /recipes/{id} concerne exclusivement le catalogue ; il ne remplace pas la génération de détail. Ne pas déclarer ce dernier endpoint implémenté.
