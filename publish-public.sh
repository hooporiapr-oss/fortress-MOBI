#!/bin/sh
# Builds the public website into ./public: every file in the repository EXCEPT
# internal development, database, test and documentation material.
# Render (fortress-MOBI): Build Command "sh publish-public.sh", Publish Directory "public".
# Nested paths are excluded with their folder. Checked on every PR by tests/publish-public.test.cjs.
set -eu
rm -rf public
mkdir public
tar -cf - \
  --exclude=./public --exclude=./.git --exclude=./.github --exclude=./.gitignore \
  --exclude=./development --exclude=./database --exclude=./tests --exclude=./coach-memory \
  --exclude=./prueba-juegos.js --exclude=./prueba-reset.js --exclude=./prueba-sin-training.js --exclude=./prueba-tablero.js \
  --exclude=./publish-public.sh \
  . | tar -xf - -C public
echo "public site: $(find public -type f | wc -l) files"
