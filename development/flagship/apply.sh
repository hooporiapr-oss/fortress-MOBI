#!/bin/sh
# Builds everything of the 31 December 2026 release: sh development/flagship/apply.sh <edominos repository>
set -eu
cp "$1/rival/hoop/out/index.html" dominoes/index.html; mkdir -p dominoes/training-camp; cp "$1/rival/hoop/out/training-camp.html" dominoes/training-camp/index.html
python3 development/flagship/shot_clock.py; python3 development/flagship/home.py; python3 development/search/apply.py
