# Guide de contenu

## Ajouter une nouvelle langue

1. Copier `content/languages/luxembourgish`.
2. Renommer le dossier avec un identifiant stable, par exemple `corsican`.
3. Mettre à jour `metadata.json`.
4. Mettre à jour `language.json`.
5. Remplacer `placement-test.json`.
6. Définir les unités dans `roadmap.json`.
7. Ajouter les fichiers `units/*.json`.
8. Ajouter les cartes dans `culture/culture-cards.json`.
9. Placer les futurs médias dans `audio/` et `images/`.

## Métadonnées minimales

```json
{
  "id": "corsican",
  "name": "Corse",
  "nativeName": "Corsu",
  "symbol": "CO",
  "region": "Corse",
  "description": "Description courte.",
  "availableLevels": ["Débutant"],
  "color": "#4f8b6b",
  "status": "available"
}
```

## Types d'exercices supportés

- `word_order`: remettre les mots dans l'ordre avec `words` et `answer`
- `multiple_choice`: choix simple avec `options`
- `fill_blank`: choix du mot manquant avec `options`
- `matching`: associations avec `pairs`
- `listening`: écoute TTS ou audio futur, réponse écrite
- `dictation`: phrase à écrire
- `find_error`: correction d'une phrase
- `dialogue`: réponse à choisir dans une conversation
- `culture_quiz`: question culturelle

## Bonnes pratiques

- Une leçon doit avoir un objectif actionnable.
- Les règles de grammaire doivent rester courtes.
- Chaque erreur doit avoir une explication utile.
- Les cartes culturelles doivent être liées au parcours.
- Les contenus doivent être vérifiés par des personnes compétentes avant usage public.
- Ne pas écrire de leçons directement dans les composants React.
