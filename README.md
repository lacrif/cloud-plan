# cloud-plan

Site qui affiche le what-if d'un déploiement : une liste de ressources en accordéons, vue avant → après,
calculée depuis le JSON d'`az deployment group what-if -o json` (`data/whatif.json`, format :
[src/types.ts](src/types.ts)), collé, téléversé ou chargé par lien
(`#/upload`). Les valeurs sensibles doivent déjà être masquées dans le JSON.

Un plan Terraform est lu de la même façon, depuis `terraform show -json plan.tfplan` (ou `terragrunt show -json`) :
il est converti au format du what-if ([src/lib/terraform.ts](src/lib/terraform.ts)). Les attributs `sensitive` sont affichés
`(sensitive)`, les valeurs inconnues `(known after apply)`, et une ressource détruite puis recréée apparaît « Modified »
avec une ligne `(replacement)`. Exemple : `sample/terraform-plan.json`, chargé par le bouton « Demo » de la page Upload.

## Développer

```bash

npm ci
npm run sample   # copie sample/whatif.json dans public/data/
npm run dev
```

## Contrôles

`npm run build` (TypeScript + Vite), `npm run lint` (oxlint). La CI GitHub Actions
([.github/workflows/ci.yml](.github/workflows/ci.yml)), sur chaque pull request et chaque push sur `main`, ajoute yamllint,
markdownlint, le build de l’image Docker et la détection de secrets (gitleaks).

## Image Docker

Le [Dockerfile](Dockerfile) construit le site (avec les données de démonstration) et le sert avec nginx sur le port 8080 :

```bash
docker build -t cloud-plan .
docker run --rm -p 8080:8080 cloud-plan
```

## GitHub Pages

Le site, avec les données de démonstration, est publié sur la branche `gh-pages`, source de GitHub Pages, par deux workflows qui
s’appuient sur [gh-pages.sh](.github/scripts/gh-pages.sh) :

- [pages.yml](.github/workflows/pages.yml) publie le site officiel à la racine à chaque push sur `main` :
  <https://lacrif.github.io/cloud-plan/> ;
- [preview.yml](.github/workflows/preview.yml) publie une preview pour chaque pull request sous `pr-<n>/`
  (<https://lacrif.github.io/cloud-plan/pr-1/> pour la PR 1), met le lien en commentaire de la PR et supprime la preview à
  la fermeture. Les PR venant d’un fork sont ignorées.

Le fichier `version.txt` à côté du site (`/version.txt`, `/pr-<n>/version.txt`) donne le commit déployé et la date de publication.

Réglage à faire une fois (Settings > Pages) : *Source* = *Deploy from a branch*, branche `gh-pages`, dossier `/ (root)`.

Le site utilise une base relative et un routage par fragment (`#/upload`), il fonctionne donc sous ces préfixes.

## Release

Une release se crée en poussant un tag `vX.Y.Z` sur `main` :

```bash
git tag v1.2.3 && git push origin v1.2.3
```

Le workflow [release.yml](.github/workflows/release.yml) crée alors la release GitHub, dont les notes sont générées
automatiquement par GitHub (catégories selon les étiquettes des pull requests : [.github/release.yml](.github/release.yml)),
et publie l’image sur Docker Hub : `<utilisateur>/cloud-plan` avec les tags `X.Y.Z`, `X.Y`, `X` et `latest`.

Secrets du dépôt à créer (Settings > Secrets and variables > Actions) :

| Secret | Rôle |
| --- | --- |
| `DOCKERHUB_USERNAME` | compte ou organisation Docker Hub |
| `DOCKERHUB_TOKEN` | jeton d’accès Docker Hub (droits lecture et écriture) |

## Thème

Le thème est celui de shadcn : des variables CSS dans [src/index.css](src/index.css), un bloc `:root` (mode jour) et un bloc
`.dark` (mode nuit). Pour changer les couleurs, remplacer ces valeurs (le CSS produit par le générateur de thèmes de
ui.shadcn.com convient) : `--primary` et `--primary-foreground` pour la couleur principale, `--radius` pour les bords. Le bandeau
du haut a ses propres variables, `--header` et `--header-foreground` (noir et blanc par défaut). Les teintes des badges
Created / Modified / Deleted sont fixes.

Titre et logo se règlent au build, par variables d'environnement (variables d’environnement du build, ou fichier `.env.local`) :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `VITE_APP_TITLE` | titre du bandeau et de l'onglet | `Cloud Plan` |
| `VITE_APP_LOGO` | logo du bandeau : fichier de `public/` (ex. `./logo.svg`) ou URL `https://` | carré de la couleur principale |
