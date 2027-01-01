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
  --exclude=./development --exclude=./database --exclude=./tests --exclude=./coach-memory --exclude=./docs --exclude="./brand/make-*.py" \
  --exclude=./prueba-juegos.js --exclude=./prueba-reset.js --exclude=./prueba-sin-training.js --exclude=./prueba-tablero.js \
  --exclude=./publish-public.sh \
  --exclude=./legends --exclude="./cinematic/media/world-legends-*" --exclude=./share/legends.jpg \
  --exclude=./shot-clock --exclude=./cinematic/index.html \
  --exclude="./cinematic/media/world-infinity.*" --exclude="./cinematic/media/world-prism.*" --exclude="./cinematic/media/world-pulse.*" --exclude="./cinematic/media/world-four*" --exclude="./cinematic/media/hooporia-trailer*" --exclude="./cinematic/media/trailer-*" \
  --exclude=./cinematic/media/dominoes-tiles.webp --exclude=./dominoes/media/shot-clock.webp --exclude=./share/shot-clock.jpg \
  . | tar -xf - -C public
# Ritnome stays behind the licensed-program entrance: on the PUBLIC copy only, a guard sends
# anyone without the program sign-in to THE FOUR. The source file (SHA-256 protected) is not touched.
R=public/ritnome/v0.1.0-dev/index.html
if [ -f "$R" ]; then
  sed -i '0,/<head>/s##<head><script>try{if(sessionStorage.getItem("fortress-mobile-gate-pass")!=="1")location.replace("/index.html")}catch(e){location.replace("/index.html")}</script>#' "$R"
  grep -q 'fortress-mobile-gate-pass' "$R" || { echo "guard not applied to Ritnome"; exit 1; }
fi
# Pages that are not for the public search results (John Burgos, 30 Dec 2026): on the PUBLIC copy only,
# they ask search engines not to list them. They keep working exactly as before for whoever uses them.
for f in 001-fortress-main 001-fortress 002-recall-main 002-recall 003-recognition-main 003-recognition 004-replay-main 004-replay 005-reset \
  access coach fortress-mobile-hub four-admin four-championship home-storefront programas report tablero-gym warmup-final ritnome/v0.1.0-dev/index; do
  p="public/$f.html"
  [ -f "$p" ] || { echo "page missing: $f"; exit 1; }
  grep -qi '<meta name="robots"' "$p" || sed -i '0,/<head[^>]*>/s//&<meta name="robots" content="noindex">/' "$p"
  grep -qi 'name="robots"[^>]*noindex' "$p" || { echo "noindex not applied: $f"; exit 1; }
done
# The hosting keeps answering for files that a new release leaves out, so these former addresses get a notice instead.
mkdir -p public/docs
for f in docs/THE-FOUR-DEPLOYMENT-PLAN.md docs/THE-FOUR-PRIVACY-AUDIT.md brand/make-brand.py brand/make-covers.py; do
  echo "This document is not public." > "public/$f"
done
# HOOPORIA LEGENDS is on hold (John Burgos, 31 Dec 2026): its files stay in the repository and out of the public site; the old address leads home.
# SHOT CLOCK is in reserve (17:02 of the same day): development/reserve/README.md. HOOPORIA.COM is the home of BASKETBALL DOMINOES; CAPICÚ, INFINITY, PRISM and PULSE are the disciplines of its Training Camp (17:40).
RESERVE="legends shot-clock cinematic"
for d in $RESERVE; do
  mkdir -p "public/$d"
  printf '%s\n' '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>HOOPORIA</title><script>location.replace("/")</script><meta http-equiv="refresh" content="0;url=/"></head><body><a href="/">HOOPORIA.COM</a></body></html>' > "public/$d/index.html"
done
# the lessons are BRUNO'S TRAINING CAMP again (1 January 2027); the address of 31 December leads there
mkdir -p public/dominoes/academy
sed 's#location.replace("/")#location.replace("/dominoes/training-camp/")#; s#url=/"#url=/dominoes/training-camp/"#; s#<a href="/">HOOPORIA.COM#<a href="/dominoes/training-camp/">HOOPORIA.COM#' public/shot-clock/index.html > public/dominoes/academy/index.html
echo "public site: $(find public -type f | wc -l) files"
