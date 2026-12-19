# CONTRIBUTING

Règles propres à ce dépôt, pour les personnes et les agents.

- Tout en français, sauf les identifiants du code.
- Avant de pousser : `npm run build && npm run lint`.
- Commits au format Conventional Commits. Exemple : `fix: corrige l'affichage des variables masquées`.
- Merge request : suivre [le modèle](.gitlab/merge_request_templates/Default.md).

## COMMITS

Format Conventional Commits. Exemple : `fix: corrige l'affichage des variables masquées`.

| Type | Effet sur la version |
| --- | --- |
| `feat` | mineure |
| `fix`, `refactor`, `perf`, `revert` | correctif |
| `docs`, `ci`, `chore`, `build`, `style`, `test` | aucun |

`!` ou `BREAKING CHANGE:` : version majeure.

## RELEASE

Automatique : à chaque push sur `main`, le workflow `release.yml` lance semantic-release, qui calcule la version
d'après les commits, crée le tag `vX.Y.Z` et la release GitHub avec ses notes, puis publie l'image Docker. Il ne crée
rien s'il n'y a rien à publier. Les PR étant fusionnées en squash, le titre de la PR doit suivre Conventional Commits.
Règles de version : `.releaserc.yml`.
