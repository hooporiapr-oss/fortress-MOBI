#!/bin/sh
# Builds the public pages of HOOPORIA.COM: sh development/flagship/apply.sh <edominos repository>   (since 1 January 2027 the homepage comes from development/simple; home.py keeps the homepage of 31 December 2026)
set -eu
cp "$1/rival/hoop/out/index.html" dominoes/index.html; mkdir -p dominoes/training-camp; cp "$1/rival/hoop/out/training-camp.html" dominoes/training-camp/index.html; cp "$1/rival/hoop/out/capicu.html" training/capicu/index.html
python3 development/simple/build.py; python3 development/search/apply.py
