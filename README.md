# cloud-plan

[![CI](https://github.com/lacrif/cloud-plan/actions/workflows/ci.yml/badge.svg)](https://github.com/lacrif/cloud-plan/actions/workflows/ci.yml)
[![Release](https://github.com/lacrif/cloud-plan/actions/workflows/release.yml/badge.svg)](https://github.com/lacrif/cloud-plan/actions/workflows/release.yml)
[![Dernière release](https://img.shields.io/github/v/release/lacrif/cloud-plan)](https://github.com/lacrif/cloud-plan/releases)
[![Docker Hub](https://img.shields.io/docker/v/lacrif/cloud-plan?sort=semver&label=docker)](https://hub.docker.com/r/lacrif/cloud-plan)
[![Licence MIT](https://img.shields.io/github/license/lacrif/cloud-plan)](LICENSE)
[![Vercel](https://img.shields.io/badge/d%C3%A9mo-Vercel-black?logo=vercel)](https://cloud-plan.vercel.app/)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-yellow.svg)](https://www.conventionalcommits.org)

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

Contrôles : `npm run build` (TypeScript + Vite) et `npm run lint` (oxlint). La CI
([ci.yml](.github/workflows/ci.yml)) les lance sur chaque PR et chaque push sur `main`, avec yamllint, markdownlint,
le build de l’image Docker et gitleaks. Règles de contribution : [CONTRIBUTING.md](CONTRIBUTING.md).

## Déploiement

**Vercel** (intégration Git, aucun workflow), avec l’exemple embarqué :

- production : chaque push sur `main` met à jour <https://cloud-plan.vercel.app/> ;
- preview : chaque PR et chaque branche a sa propre URL, commentée sur la PR. La protection Vercel Authentication
  s’ajuste dans Project Settings > Deployment Protection.

**Docker** : le [Dockerfile](Dockerfile) construit le site (données de démonstration incluses) et le sert avec nginx
sur le port 8080.

```bash
docker build -t cloud-plan .
docker run --rm -p 8080:8080 cloud-plan
```

Images sur Docker Hub (`lacrif/cloud-plan`) : `edge` à chaque push sur `main`
([docker-publish.yml](.github/workflows/docker-publish.yml), qui synchronise aussi ce README avec la page Docker Hub),
`X.Y.Z`, `X.Y`, `X` et `latest` à chaque release.

## Thème

Le thème est celui de shadcn : des variables CSS dans [src/index.css](src/index.css), un bloc `:root` (mode jour) et un bloc
`.dark` (mode nuit). Pour changer les couleurs, remplacer ces valeurs (le CSS produit par le générateur de thèmes de
ui.shadcn.com convient) : `--primary` et `--primary-foreground` pour la couleur principale (orange par défaut, `oklch(0.705 0.192 50)`, avec un texte noir), `--radius` pour les bords (`0.5rem`). Le bandeau
du haut a ses propres variables, `--header` et `--header-foreground` (noir et blanc par défaut). Les teintes des badges
Created / Modified / Deleted sont fixes.

Titre et logo se règlent au build, par variables d’environnement (du build ou du fichier `.env.local`) :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `VITE_APP_TITLE` | titre du bandeau et de l'onglet | `Cloud Plan` |
| `VITE_APP_LOGO` | logo du bandeau : fichier de `public/` (ex. `./logo.svg`) ou URL `https://` | carré orange (la couleur principale) |
