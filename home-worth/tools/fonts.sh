#!/bin/sh
# Caveat (SIL OFL 1.1) from github.com/google/fonts, static instances cut from the variable font with fontTools.
# usage: sh tools/fonts.sh <project> <python with fontTools>
set -e
F="$1/fonts"; PY="$2"; T=$(mktemp -d); mkdir -p "$F"
G=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -sfL -o "$T/Caveat.ttf" "$G/caveat/Caveat%5Bwght%5D.ttf"
"$PY" -m fontTools.varLib.instancer "$T/Caveat.ttf" wght=700 -o "$F/Caveat-Bold.ttf" -q
"$PY" -m fontTools.varLib.instancer "$T/Caveat.ttf" wght=600 -o "$F/Caveat-SemiBold.ttf" -q
"$PY" -m fontTools.varLib.instancer "$T/Caveat.ttf" wght=500 -o "$F/Caveat-Medium.ttf" -q
curl -sfL -o "$F/OFL-caveat.txt" "$G/caveat/OFL.txt"
rm -rf "$T"; echo "fonts ok"
