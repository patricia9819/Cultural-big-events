#!/bin/bash
# Fills out/ with the frames of a finished film, so that only the part that changes has to be computed again.
# usage: ./from_mp4.sh film.mp4        frames that are already in out/ are kept.   Then delete the frames of the changed part and run ./auto.sh
set -e; F=$(realpath "$1"); cd "$(dirname "$0")"; T=$(mktemp -d "$PWD/mp4.XXXX"); mkdir -p out seq/dive
FF=$(command -v ffmpeg || echo "npx --prefix ../work/hy2 remotion ffmpeg")
# a jpeg holds bt.601 full range colour, the film bt.709 : without the conversion the colours shift
$FF -v error -i "$F" -an -vf "scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc:flags=lanczos+accurate_rnd+full_chroma_int,format=yuvj444p" -start_number 0 -q:v 1 -qmin 1 "$T/%04d.jpg"
N=$(ls "$T" | wc -l); [ "$N" = 3584 ] || { echo "$N frames instead of 3584, nothing changed"; rm -rf "$T"; exit 1; }
for f in "$T"/*.jpg; do n=${f##*/}; [ -s out/$n ] || mv "$f" out/$n; done; rm -rf "$T"
for i in $(seq 1120 2127); do printf -v n %04d $((i-1120)); [ -s seq/dive/$n.jpg ] || ln -f out/$i.jpg seq/dive/$n.jpg; done      # the diving part keeps its own numbering
echo "out/ has $(ls out | wc -l) frames"
