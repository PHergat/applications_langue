# Langues d'ici

Application web V1 pour apprendre des langues régionales et territoriales. Le luxembourgeois sert de langue pilote, avec une architecture prête à accueillir le corse, l'alsacien, le catalan, le breton, l'occitan et d'autres langues.

## Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS, Zustand, Lucide React
- Backend: Node.js, Express, TypeScript
- Données: fichiers JSON dans `content/languages`
- Persistance V1: profil local côté navigateur + SQLite backend préparé pour profils, progrès et défis

## Installation

```bash
npm install
```

## Lancement en développement

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000/api

## Build

```bash
npm run build
npm start
```

Le backend sert le build frontend si `frontend/dist` existe.

## Structure

```text
frontend/src
  components        Composants UI partagés
  features          Domaines frontend: profil, learning, social...
  pages             Réservé aux pages isolées futures
  types             Types de contenu
  utils             API et progression

backend/src
  routes            API REST
  services          Chargement du contenu JSON
  db                Initialisation SQLite
  modules           Emplacements prêts par domaine

content/languages
  luxembourgish     Langue pilote complète V1
  corsican          Structure à venir
  catalan           Structure à venir
  breton            Structure à venir
  alsatian          Structure à venir
  occitan           Structure à venir
```

## Routes API principales

- `GET /api/languages`
- `GET /api/languages/:languageId`
- `GET /api/languages/:languageId/roadmap`
- `GET /api/languages/:languageId/culture`
- `GET /api/languages/:languageId/placement-test`
- `POST /api/users/local-profile`
- `POST /api/users/:userId/progress`
- `GET /api/social/demo`
- `POST /api/social/challenges`
- `GET /api/statistics/:userId`

## Fonctionnalités V1

- Accueil responsive
- Onboarding avec pseudo, langue, objectif et test de niveau
- Tableau de bord avec XP, série, progression et recommandation
- Parcours visuel avec leçons verrouillées/déverrouillées
- Moteur d'exercices alimenté par JSON
- XP, badges simples, mots maîtrisés, file de révision locale
- Culture intégrée au parcours
- Statistiques par compétence
- Page social de démonstration
- Profil local persistant

## Notes pédagogiques

Les contenus luxembourgeois sont des données de démonstration structurées pour être relues et enrichies par des locuteurs, enseignants ou associations. Les exercices évitent de coder les leçons dans React: les composants lisent les types génériques depuis les fichiers JSON.
