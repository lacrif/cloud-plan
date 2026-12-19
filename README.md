# cloud-plan

[![pipeline status](https://gitlab.tech.orange/m2c-azure-falco/cloud-plan/badges/main/pipeline.svg)](https://gitlab.tech.orange/m2c-azure-falco/cloud-plan/-/pipelines)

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

`npm run build` (TypeScript + Vite), `npm run lint` (oxlint). La CI ajoute yamllint, markdownlint
et la détection de secrets.

## Thème

Le thème est celui de shadcn : des variables CSS dans [src/index.css](src/index.css), un bloc `:root` (mode jour) et un bloc
`.dark` (mode nuit). Pour changer les couleurs, remplacer ces valeurs (le CSS produit par le générateur de thèmes de
ui.shadcn.com convient) : `--primary` et `--primary-foreground` pour la couleur principale, `--radius` pour les bords. Le bandeau
du haut a ses propres variables, `--header` et `--header-foreground` (noir et blanc par défaut). Les teintes des badges
Created / Modified / Deleted sont fixes.

Titre et logo se règlent au build, par variables d'environnement (variables CI/CD GitLab, ou fichier `.env.local`) :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `VITE_APP_TITLE` | titre du bandeau et de l'onglet | `Cloud Plan` |
| `VITE_APP_LOGO` | logo du bandeau : fichier de `public/` (ex. `./logo.svg`) ou URL `https://` | carré de la couleur principale |
