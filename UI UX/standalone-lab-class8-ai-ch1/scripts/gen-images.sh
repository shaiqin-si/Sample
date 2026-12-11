#!/usr/bin/env bash
# Makes every missing image: one Codex run per file in image-jobs/, 3 at a time.
# Safe to run again: finished images are skipped. Progress: raw-images/_status.log
# Usage: bash scripts/gen-images.sh [pattern]   e.g.  bash scripts/gen-images.sh 'cover-*'
cd "$(dirname "$0")/.."
ls image-jobs/${1:-*}.txt | xargs -P 3 -I{} bash scripts/gen-one.sh {}
echo "$(date '+%F %T') batch finished (${1:-all})" >> raw-images/_status.log
