# Protocole de benchmark IA — Frigo SOS

## 1. Objectif

Sélectionner le modèle Gemini offrant le meilleur
compromis entre qualité, fiabilité, rapidité et coût
pour les fonctionnalités IA de Frigo SOS.

## 2. Périmètre

Le benchmark couvre deux pipelines :

- Reconnaissance des ingrédients par image et texte.
- Recommandation, adaptation et génération de recettes.

## 3. Conditions expérimentales

- Même dataset pour tous les modèles.
- Mêmes instructions et prompts.
- Mêmes schémas de réponse.
- Paramètres de génération comparables.
- Enregistrement des erreurs et des temps de réponse.
- Identification exacte des modèles testés.

## 4. Métriques

- Precision.
- Recall.
- F1-score.
- Taux de réponses JSON valides.
- Respect des contraintes utilisateur.
- Temps de réponse.
- Consommation de tokens et coût estimé.

## 5. Critères éliminatoires

- Non-respect des allergies déclarées.
- Résultats dangereux ou incohérents.
- Incapacité à fournir les données structurées attendues.

## 6. Sélection finale

Le modèle sera retenu sur la base des résultats
expérimentaux et des contraintes du projet.

Aucun modèle n'est considéré comme sélectionné
définitivement avant l'exécution du benchmark.