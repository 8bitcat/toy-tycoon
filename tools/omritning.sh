#!/bin/bash
# Före- och efterbilder till omritningen, åtta webbläsare samtidigt: tools/omritning.sh efter  → tools/out/omritning/<scen>-efter.png
cd "$(dirname "$0")/.."
export VY_OUT=tools/out/omritning VY_SUF=-${1:-efter} VY_SEED=7
mkdir -p $VY_OUT
k() { timeout 110 node "$@" 2>&1 | grep -E "✗|fel:|Error|okänd" ; }
if [ "$2" = snabb ]; then
  k tools/vy.mjs start,foretag & k tools/vy.mjs museum & k shots/prov21.mjs fritt & k tools/vy.mjs fira & k shots/prov21.mjs designer & k tools/vy.mjs fabrik & k tools/vy.mjs barn &
else
  k tools/vy.mjs start,ny,guide,butik & k tools/vy.mjs bygg,fira & k tools/vy.mjs manad,personal & k tools/vy.mjs lansera,nyheter,leksaker & k tools/vy.mjs foretag,fabrik &
  k tools/vy.mjs barn,museum & k tools/vy.mjs klocka & k shots/prov21.mjs designer & k shots/prov21.mjs massan,rivaler & k shots/prov21.mjs fika,band & k shots/prov21.mjs fritt,kontor &
fi
wait
echo klart
