#!/usr/bin/env bash
# Crée le dépôt GitHub, pousse le code et active GitHub Pages.
# Prérequis : git et GitHub CLI (https://cli.github.com), puis `gh auth login`.
set -e
REPO="${1:-mhw-iceborne-randomizer}"
git init -b main
git add .
git commit -m "Randomizer MHW Iceborne : défi de chasse et bingo versus"
gh repo create "$REPO" --public --source=. --remote=origin --push
USER=$(gh api user -q .login)
gh api -X POST "repos/$USER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" || true
echo "Site : https://$USER.github.io/$REPO/ (compte 1 à 2 minutes)"
