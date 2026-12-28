#!/bin/sh
# Joins the preserved masters and verifies them.
for e in LANDSCAPE PORTRAIT; do cat HOOPORIA-TRAILER-$e-MASTER.mp4.part* > HOOPORIA-TRAILER-$e-MASTER.mp4; done
grep MASTER SHA256SUMS | sha256sum -c
