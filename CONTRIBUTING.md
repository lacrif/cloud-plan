# CONTRIBUTING

Règles propres à ce dépôt, pour les personnes et les agents.

- Tout en français, sauf les identifiants du code.
- Avant de pousser : `npm run build && npm run lint`.
- Pull request : suivre [le modèle](.github/pull_request_template.md). Les PR sont fusionnées en squash : le titre
  suit Conventional Commits (`docs:` pour la documentation).

## Commits

Format Conventional Commits. Exemple : `fix: corrige l'affichage des variables masquées`.

| Type | Effet sur la version |
| --- | --- |
| `feat` | mineure |
| `fix`, `refactor`, `perf`, `revert` | correctif |
| `docs`, `ci`, `chore`, `build`, `style`, `test` | aucun |

`!` ou `BREAKING CHANGE:` : version majeure. Règles de version : [.releaserc.yml](.releaserc.yml).

## Release

Automatique, à chaque push sur `main` (voir le [README](README.md#release)) : seuls les commits `feat` et `fix` (et
assimilés) fusionnés publient une version ; sinon rien n’est créé.
