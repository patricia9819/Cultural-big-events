#!/bin/bash
# frames + sound -> mp4, through the Remotion project in work/hy2
set -e; cd "$(dirname "$0")"; V=$PWD; W=$(cd ../work && pwd); OUT=${1:-$(cd .. && pwd)/hangyodon_他在想什麼_reels.mp4}
CH=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
[ -s mus/mix.wav ] && cp mus/mix.wav "$W/hy2/public/mix.wav"
cd "$W/hy2"; rm -rf ../final2/bundle; mkdir -p ../final2; npx remotion bundle src/index.ts --out-dir=../final2/bundle --log=error
mkdir -p ../final2/bundle/public/f; for f in "$V"/out/[0-9][0-9][0-9][0-9].jpg; do ln -f "$f" ../final2/bundle/public/f/; done
R(){ npx remotion render ../final2/bundle Reel "../final2/$1.mp4" --frames="$2" --muted --concurrency=2 --codec=h264 --crf=15 --x264-preset=medium --image-format=jpeg --jpeg-quality=96 --color-space=bt709 --pixel-format=yuv420p --browser-executable="$CH" --log=error; }
R a 0-1791 & A=$!; R b 1792-3583 & B=$!; wait $A; wait $B
cd ../final2; printf "file a.mp4\nfile b.mp4\n" > l.txt
FF=$(command -v ffmpeg || echo "npx --prefix ../hy2 remotion ffmpeg")
$FF -v error -y -f concat -safe 0 -i l.txt -i "$W/hy2/public/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart "$OUT"
ls -la "$OUT"
