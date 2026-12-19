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

Lancer le pipeline sur `main` avec l'input `workflow: release`. Le job `semantic-release-info` calcule la
version et les notes, le job manuel `semantic-release` crée le tag `vX.Y.Z`, met à jour `CHANGELOG.md` et crée
la release GitLab. Il ne crée rien s'il n'y a rien à publier. Version et notes : `.releaserc.yml`.
