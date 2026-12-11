#!/usr/bin/env bash
# Makes the missing images in mission order (covers first), 4 at a time. Safe to run again: finished images are skipped.
# Progress: raw-images/_status.log
cd "$(dirname "$0")/.."
mkdir -p raw-images/logs
ORDER="cover- scene- p- prop-orderbook m1- t- a- h- d- prop-v- s- k- pl- prop- src- c- g- r- f-"
{ for p in $ORDER; do ls image-jobs/${p}*.txt 2>/dev/null; done; ls image-jobs/*.txt; } | grep -v '/_' | awk '!seen[$0]++' | xargs -P 4 -I{} bash scripts/gen-one.sh {}
echo "$(date '+%F %T') ordered batch finished" >> raw-images/_status.log
