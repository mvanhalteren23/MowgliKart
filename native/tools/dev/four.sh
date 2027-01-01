#!/bin/sh
# How much four screens have to draw, with the Series X settings. Up to about 17 million triangles has held 60 pictures a second.
#   sh native/tools/dev/four.sh <karttest> <outdir> <course> ...       SPOTS="1 2 3" looks at more places round the lap
K=$1; O=$2; shift 2; mkdir -p "$O"; S="$O/four.txt"; { echo 'size 1280 720'; for i in 0 1 2 3; do echo "pad $i"; done; echo 'run 0.05'; for id in "$@"; do echo "js T.quick(\"$id\",{bot:1,players:4,time:\"day\",sky:\"clear\"});T.skip(9);T.view.tier?.(3)"; for i in ${SPOTS:-1}; do echo 'run 0.05'; echo "js N.log('FOUR $id $i '+N.stats())"; echo "shot ${id}_$i"; echo 'js T.skip(8)'; done; done; } > "$S"
KART_X=1 "$K" "$(dirname "$0")/../../assets/" "$O/" "$S" 2>&1 | grep -E 'FOUR|SCRIPT'
