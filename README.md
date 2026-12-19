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

## Vercel

Le site, avec l’exemple embarqué, est déployé par l’intégration Git de Vercel (aucun workflow) :

- **Production** : chaque push sur `main` met à jour <https://cloud-plan.vercel.app/> ;
- **Preview** : chaque pull request et chaque branche reçoit sa propre URL, dont le lien est commenté sur la PR par Vercel.

Vercel détecte Vite (`npm run build`, dossier `dist`). Le site utilise une base relative et un routage par fragment (`#/upload`).
Par défaut, la protection Vercel Authentication demande une connexion Vercel pour voir les previews ; elle se règle dans
Project Settings > Deployment Protection.

## Release

Les releases sont automatiques. À chaque push sur `main`, le workflow [release.yml](.github/workflows/release.yml) lance
[semantic-release](https://github.com/semantic-release/semantic-release), qui calcule la version d’après les commits
([Conventional Commits](CONTRIBUTING.md#commits), règles dans [.releaserc.yml](.releaserc.yml)). S’il y a quelque chose à
publier, il crée le tag `vX.Y.Z` et la release GitHub avec ses notes, puis l’image est publiée sur Docker Hub :
`<utilisateur>/cloud-plan` avec les tags `X.Y.Z`, `X.Y`, `X` et `latest`.

Les PR étant fusionnées en squash, le titre de la PR doit suivre Conventional Commits (`feat: …`, `fix: …`).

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
