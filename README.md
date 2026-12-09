# Suivi Sportif

Application web installable (PWA) de suivi musculation et alimentation. Les données sont stockées sur le téléphone (IndexedDB), sans compte ni serveur.

## Fonctionnalités

- Profil : sexe, âge, taille, objectif, niveau, matériel, séances par semaine
- Suivi du poids
- Bibliothèque d'exercices (≈ 40 de base + exercices perso)
- Saisie de séance : séries, reps, charges, rappel de la dernière performance
- Historique des séances
- Sauvegarde / restauration en JSON
- Illustrations des exercices (position de départ / d'arrivée animées)
- Records par exercice (charge max, 1RM estimé, volume, reps) et badge 🏆 en séance
- Graphiques de progression par exercice et du poids de corps

## Feuille de route

1. ✅ Base et suivi des séances
2. ✅ Progression : graphiques par exercice, records, design
3. Mode séance guidée : programme, chrono de repos, vibrations, écran allumé
4. Recommandations de programme selon le profil
5. Alimentation : calories, macros, base d'aliments

## Développement

```bash
npm install
npm run dev      # serveur local
npm run build    # build de production dans dist/
```

Le déploiement sur GitHub Pages se fait automatiquement à chaque push sur `main`
(activer Pages avec la source « GitHub Actions » dans les réglages du repo).

## Stack

React + TypeScript + Vite, Dexie (IndexedDB), vite-plugin-pwa.

## Crédits

Images d'exercices : [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (domaine public, Unlicense).
Icônes : [Lucide](https://lucide.dev) (ISC).
