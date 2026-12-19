#!/usr/bin/env bash
# Met à jour la branche gh-pages, source de GitHub Pages :
#   gh-pages.sh root <dossier>   publie le site officiel à la racine (les previews pr-* sont conservées)
#   Chaque publication ajoute version.txt (commit déployé et date UTC), consultable à côté du site.
#   gh-pages.sh pr <n> <dossier> publie la preview de la PR n sous pr-<n>/
#   gh-pages.sh remove <n>       supprime la preview de la PR n
# Variables : GITHUB_TOKEN, GITHUB_REPOSITORY (ou GH_PAGES_REMOTE pour viser un autre dépôt, utile aux essais).
set -euo pipefail

mode=${1:?mode}
case "$mode" in
  root) src=${2:?dossier} ;;
  pr) pr=${2:?numéro}; src=${3:?dossier} ;;
  remove) pr=${2:?numéro} ;;
  *) echo "mode inconnu : $mode" >&2; exit 2 ;;
esac

[ -z "${src:-}" ] || src=$(realpath "$src")
url=${GH_PAGES_REMOTE:-"https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"}
work=$(mktemp -d)
if git ls-remote --exit-code --heads "$url" gh-pages >/dev/null 2>&1; then
  git clone --quiet --branch gh-pages "$url" "$work"
else
  git init --quiet "$work"
  git -C "$work" checkout --quiet --orphan gh-pages
  git -C "$work" remote add origin "$url"
fi
cd "$work"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

case "$mode" in
  root)
    find . -mindepth 1 -maxdepth 1 ! -name .git ! -name 'pr-*' -exec rm -rf {} +
    cp -a "$src"/. .
    printf '%s\n%s\n' "${GITHUB_SHA:-local}" "$(date -u +%FT%TZ)" > version.txt
    ;;
  pr)
    rm -rf "pr-$pr"
    mkdir "pr-$pr"
    cp -a "$src"/. "pr-$pr"/
    printf '%s\n%s\n' "${GITHUB_SHA:-local}" "$(date -u +%FT%TZ)" > "pr-$pr/version.txt"
    ;;
  remove)
    rm -rf "pr-$pr"
    ;;
esac
touch .nojekyll

git add -A
if git diff --cached --quiet; then echo "gh-pages déjà à jour"; exit 0; fi
git commit --quiet -m "Publie ($mode${pr:+ #$pr}) depuis ${GITHUB_SHA:-local}"
# Une autre publication peut avoir poussé entre-temps : on réessaie après rebase.
for attempt in 1 2 3; do
  if git push --quiet origin gh-pages; then exit 0; fi
  git pull --quiet --rebase origin gh-pages || true
  sleep $((attempt * 2))
done
echo "échec du push sur gh-pages" >&2
exit 1
