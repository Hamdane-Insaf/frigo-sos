# Rapport de benchmark IA — Frigo SOS

## Objectif

Sélectionner un modèle multimodal adapté aux pipelines
de reconnaissance et de recommandation de recettes.

## Fournisseur retenu

Google Gemini API.

## Modèles étudiés

- Gemini 3.8 Flash
- Gemini 3.5 Flash-Lite
- Gemini 3.1 Flash-Lite

## Protocole

- 6 cas de reconnaissance visuelle.
- 4 cas de reconnaissance textuelle.
- 3 cas de recommandation.
- Prompts et schémas comparables.
- Validation des réponses avec Pydantic.
- Mesure de la latence et des erreurs.
- Délai HTTP configuré à 30 secondes.
- Sauvegarde progressive des résultats.

## Résultats de reconnaissance

| Modèle | F1 sur succès | Succès | Latence moyenne |
|---|---:|---:|---:|
| Gemini 3.5 Flash-Lite | 87.64 % | 90 % | 5.267 s |
| Gemini 3.1 Flash-Lite | 88.04 % | 80 % | 3.843 s |

## Résultats de recommandation

| Modèle | Score corrigé | Succès | Latence moyenne |
|---|---:|---:|---:|
| Gemini 3.5 Flash-Lite | 66.67 % | 66.67 % | 1.715 s |
| Gemini 3.1 Flash-Lite | 100 % | 100 % | 1.580 s |

## Difficultés rencontrées

- Erreurs HTTP 503.
- Délais élevés de Gemini 3.8 Flash.
- Incompatibilité de certaines contraintes JSON Schema.
- Chemins d'images incorrects.
- Annotations initiales incomplètes.
- Variantes lexicales des ingrédients.

## Améliorations apportées

- Validation préalable du dataset.
- Configuration du timeout HTTP.
- Sauvegarde progressive des résultats.
- Correction des schémas Pydantic.
- Normalisation des ingrédients.
- Réévaluation hors ligne des résultats.

## Décision

Gemini 3.1 Flash-Lite est retenu pour la première
implémentation des deux pipelines IA.

## Justification

Le modèle présente un compromis intéressant entre
la qualité des résultats, la rapidité et la simplicité
d'intégration.

## Limites

- Dataset expérimental de petite taille.
- Certaines annotations visuelles restent à confirmer.
- Variabilité des performances et de la disponibilité.
- Coût réel à suivre pendant l'intégration.
- Les contrôles automatiques ne garantissent pas
  la sécurité alimentaire.
- Le pipeline hybride complet avec PostgreSQL
  n'a pas encore été évalué.