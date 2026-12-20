# DiffSky

[![CI](https://github.com/lacrif/diffsky/actions/workflows/ci.yml/badge.svg)](https://github.com/lacrif/diffsky/actions/workflows/ci.yml)
[![Release](https://github.com/lacrif/diffsky/actions/workflows/release.yml/badge.svg)](https://github.com/lacrif/diffsky/actions/workflows/release.yml)
[![Dernière release](https://img.shields.io/github/v/release/lacrif/diffsky)](https://github.com/lacrif/diffsky/releases)
[![Docker Hub](https://img.shields.io/docker/v/lacrif/diffsky?sort=semver&label=docker)](https://hub.docker.com/r/lacrif/diffsky)
[![Licence MIT](https://img.shields.io/github/license/lacrif/diffsky)](LICENSE)
[![Vercel](https://img.shields.io/badge/d%C3%A9mo-Vercel-black?logo=vercel)](https://diffsky.vercel.app/)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-yellow.svg)](https://www.conventionalcommits.org)

Visualisez le résultat d'un déploiement avant de l'appliquer : chaque ressource est un accordéon qui montre
l'état avant → après. Les entrées acceptées :

- le JSON d'`az deployment group what-if -o json` (format : [src/types.ts](src/types.ts)) ;
- un plan Terraform, via `terraform show -json plan.tfplan` (ou `terragrunt show -json`), converti au format
  du what-if ([src/lib/terraform.ts](src/lib/terraform.ts)). Les ressources Azure et AWS (`aws_*`) ont leur icône
  ([src/components/ResourceIcon.tsx](src/components/ResourceIcon.tsx)).

Le JSON se colle, se téléverse ou se charge par lien depuis la page `#/upload`, où le bouton « Demo » charge
[un exemple](sample/terraform-plan.json) (ou [un plan AWS](sample/terraform-plan-aws.json)). Les valeurs sensibles doivent déjà être masquées : les attributs `sensitive`
s'affichent `(sensitive)`, les valeurs inconnues `(known after apply)`, et une ressource détruite puis recréée apparaît
« Modified » avec une ligne `(replacement)`.

**Lien direct** : `https://diffsky.vercel.app/?url=https://…/plan.json` télécharge et affiche le fichier distant au
chargement. Le serveur qui l'héberge doit autoriser le CORS (raw GitHub, Gist, blob public) ; une URL privée ou
authentifiée échoue avec un message d'erreur et un lien vers le chargement manuel (sauf sur un GitLab configuré, voir
ci-dessous).

## Connexion GitLab (GitLab on-premise, dépôts internes)

Le site reste 100 % statique : « Sign in with GitLab » utilise OAuth 2 avec PKCE, sans secret. Sans configuration, rien ne
change (Vercel, Docker Hub). Pour l'activer :

1. Dans GitLab (*Admin > Applications*, ou *Paramètres > Applications* d'un groupe ou d'un utilisateur), créer une application
   **non confidentielle** (décocher *Confidential*), scope `read_api`, avec pour *Redirect URI* l'adresse exacte du site
   (ex. `https://pages.gitlab.example.com/diffsky/`, avec le `/` final si le site en a un).
2. Renseigner `VITE_GITLAB_URL` (ex. `https://gitlab.example.com`) et `VITE_GITLAB_CLIENT_ID` (l'*Application ID*) :
   - **en priorité, dans un fichier `.env.local`** à la racine (ignoré par git, lu par `npm run dev` et `npm run build`) :

     ```text
     VITE_GITLAB_URL=https://gitlab.example.com
     VITE_GITLAB_CLIENT_ID=<Application ID>
     ```

   - sinon, en variables d'environnement : sous Linux, macOS ou WSL, sur la même ligne que la commande
     (`VITE_GITLAB_URL=https://… VITE_GITLAB_CLIENT_ID=… npm run dev`) ; sous PowerShell,
     `$env:VITE_GITLAB_URL="https://…"; $env:VITE_GITLAB_CLIENT_ID="…"; npm run dev` ; en CI, variables CI/CD du job
     GitLab Pages. Elles l'emportent sur `.env.local`.
3. Le menu affiche alors « Sign in with GitLab ». Un lien `?url=` vers ce GitLab (API, ou lien « fichier brut »
   `…/-/raw/<branche>/<fichier>`, ou artefact de job servi par GitLab Pages
   `https://<groupe racine>.pages.<hôte GitLab>/-/<projet sans le groupe racine>/-/jobs/<id>/artifacts/<fichier>`, tous deux convertis en appel d'API)
   est téléchargé avec le jeton (un lien d'API dont le chemin de projet contient des « / » au lieu de « %2F », que le paramètre
   `?url=` décode, est remis en forme) ; si le chargement échoue, le message
   d'erreur propose de se connecter.

Un lien `?url=` qui vise ce GitLab renvoie directement vers la page de connexion GitLab si on n'est pas connecté (une seule
tentative par onglet). Avec `VITE_GITLAB_REQUIRED=true`, la connexion est obligatoire : une page « Sign in required » remplace
le site tant qu'on n'est pas connecté (contrôle côté navigateur : il ne protège pas les fichiers servis avec le site).

Le jeton est gardé en `sessionStorage` (disparaît à la fermeture de l'onglet) et n'est envoyé qu'au domaine de
`VITE_GITLAB_URL`. Le GitLab doit autoriser le CORS depuis l'adresse du site (c'est le cas de `/oauth/token` et de l'API).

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

- production : chaque push sur `main` met à jour <https://diffsky.vercel.app/> ;
- preview : chaque PR et chaque branche a sa propre URL, commentée sur la PR. La protection Vercel Authentication
  s’ajuste dans Project Settings > Deployment Protection.

**Docker** : le [Dockerfile](Dockerfile) construit le site (données de démonstration incluses) et le sert avec nginx
sur le port 8080.

```bash
docker build -t diffsky .
docker run --rm -p 8080:8080 diffsky
```

Images sur Docker Hub (`lacrif/diffsky`) : `edge` à chaque push sur `main`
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
| `VITE_APP_TITLE` | titre du bandeau et de l'onglet | `DiffSky` |
| `VITE_GITLAB_URL` | adresse du GitLab pour la connexion OAuth (voir « Connexion GitLab ») | connexion désactivée |
| `VITE_GITLAB_CLIENT_ID` | *Application ID* de l'application GitLab non confidentielle | connexion désactivée |
| `VITE_GITLAB_REQUIRED` | `true` : page de connexion GitLab obligatoire avant d'afficher le site | `false` |
| `VITE_APP_LOGO` | logo du bandeau : fichier de `public/` (ex. `./logo.svg`) ou URL `https://` | carré orange (la couleur principale) |
