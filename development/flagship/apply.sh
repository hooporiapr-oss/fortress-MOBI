#!/bin/sh
# Builds everything of the 31 December 2026 release: sh development/flagship/apply.sh <edominos repository>
set -eu
cp "$1/rival/hoop/out/index.html" dominoes/index.html; mkdir -p dominoes/academy; cp "$1/rival/hoop/out/academy.html" dominoes/academy/index.html; cp "$1/rival/hoop/out/capicu.html" training/capicu/index.html
python3 development/flagship/home.py; python3 development/search/apply.py
