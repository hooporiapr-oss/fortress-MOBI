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
# Ritnome stays behind the licensed-program entrance: on the PUBLIC copy only, a guard sends
# anyone without the program sign-in to THE FOUR. The source file (SHA-256 protected) is not touched.
R=public/ritnome/v0.1.0-dev/index.html
if [ -f "$R" ]; then
  sed -i '0,/<head>/s##<head><script>try{if(sessionStorage.getItem("fortress-mobile-gate-pass")!=="1")location.replace("/index.html")}catch(e){location.replace("/index.html")}</script>#' "$R"
  grep -q 'fortress-mobile-gate-pass' "$R" || { echo "guard not applied to Ritnome"; exit 1; }
fi
echo "public site: $(find public -type f | wc -l) files"
