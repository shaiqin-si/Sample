#!/usr/bin/env bash
# Makes ONE image with Codex from image-jobs/<name>.txt -> raw-images/<name>.png. Skips it if the PNG already exists.
# Names that start with "prop-" get a see-through background.
job="$1"; name=$(basename "$job" .txt); out="raw-images/$name.png"
[ -s "$out" ] && exit 0
if [[ $name == prop-* ]]; then tail=image-jobs/_tail-prop.md; else tail=image-jobs/_tail-photo.md; fi
{ sed "s#{OUT}#$out#" image-jobs/_head.md; echo; cat "$job"; echo; cat "$tail"; } \
  | timeout 900 codex exec -s workspace-write --skip-git-repo-check -C . - > "raw-images/logs/$name.log" 2>&1
if [ -s "$out" ]; then echo "$(date '+%F %T') done   $name" >> raw-images/_status.log
else echo "$(date '+%F %T') FAILED $name (see raw-images/logs/$name.log)" >> raw-images/_status.log; fi
