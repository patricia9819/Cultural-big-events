#!/bin/bash
# frames + sound -> mp4, through the Remotion project in work/hy2.   Every segment is kept as a part: only the ones whose frames changed are made again.
# usage: ./assemble.sh [out.mp4]      env: MB=90 size of the delivered file in megabytes, JOBS=2
set -e; cd "$(dirname "$0")"; V=$PWD; W=$(cd ../work && pwd); OUT=${1:-$(cd .. && pwd)/hangyodon_乖乖上班吧_reels.mp4}; F2="$W/final2"; MB=${MB:-90}
CH=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
[ -s mus/mix.wav ] && cp mus/mix.wav "$W/hy2/public/mix.wav"
cd "$W/hy2"; rm -rf "$F2/bundle"; mkdir -p "$F2/parts"; npx remotion bundle src/index.ts --out-dir="$F2/bundle" --log=error
mkdir -p "$F2/bundle/public/f"; for f in "$V"/out/[0-9][0-9][0-9][0-9].jpg; do ln -f "$f" "$F2/bundle/public/f/"; done
part(){ # name first last
  local p="$F2/parts/$1.mp4" new; new=$(for i in $(seq $2 $3); do echo "$V/out/$(printf %04d $i).jpg"; done | xargs stat -L -c %Y | sort -n | tail -1)
  [ -s "$p" ] && [ "$(stat -c %Y "$p")" -gt "$new" ] && { echo "kept $1"; return 0; }
  npx remotion render "$F2/bundle" Reel "$F2/parts/$1.tmp.mp4" --frames="$2-$3" --muted --concurrency=2 --codec=h264 --crf=15 --x264-preset=medium --image-format=jpeg --jpeg-quality=96 --color-space=bt709 --pixel-format=yuv420p --browser-executable="$CH" --log=error && mv "$F2/parts/$1.tmp.mp4" "$p" && echo "made $1"; }
export -f part; export F2 V CH
printf '%s\n' "a_office 0 671" "b_flood 672 1119" "c_dive1 1120 1623" "d_dive2 1624 2127" "e_deep 2128 2351" "f_rise 2352 2799" "g_back 2800 3135" "h_end 3136 3583" | xargs -P ${JOBS:-2} -L 1 bash -c 'part "$@"' _
cd "$F2"; ls parts/?_*.mp4 | sed "s/.*/file '&'/" > l.txt; [ $(wc -l < l.txt) = 8 ]
FF=$(command -v ffmpeg || echo "npx --prefix $W/hy2 remotion ffmpeg")
$FF -v error -y -f concat -safe 0 -i l.txt -c copy -movflags +faststart master.mp4
# delivery copy : two passes to a size that a phone can fetch.   (the plain aac settings put a click on the hit at beat 92)
BR=$(( MB*8000/60 - 320 ))k; C="-c:v libx264 -preset medium -b:v $BR -maxrate 30M -bufsize 45M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -x264-params keyint=120"
$FF -v error -y -i master.mp4 $C -pass 1 -an -f null /dev/null
$FF -v error -y -i master.mp4 -i "$W/hy2/public/mix.wav" -map 0:v -map 1:a $C -pass 2 -c:a aac -b:a 320k -aac_coder fast -aac_tns 0 -aac_pns 0 -aac_is 0 -shortest -movflags +faststart "$OUT"
ls -la "$OUT"
