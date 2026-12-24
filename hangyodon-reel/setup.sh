#!/bin/bash
# Rebuilds the working folder of the film in a fresh machine.
# usage: bash hangyodon-reel/setup.sh <work folder> <folder with the original photos> [asset pack .zip]
set -e
SRC=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; ROOT=$(cd "$1" && pwd); PHOTOS=$(cd "$2" && pwd)
cp -rn "$SRC/v2" "$SRC/work" "$ROOT/"
grep -rlZ -e '@ROOT@' -e '@PHOTOS@' "$ROOT/v2" "$ROOT/work" --include='*.py' --include='*.js' --include='*.sh' | xargs -0 -r sed -i "s#@ROOT@#$ROOT#g;s#@PHOTOS@#$PHOTOS#g"
if [ -n "$3" ]; then unzip -qo "$3" -d "$ROOT"; fi
[ -n "$FILES_ONLY" ] && { echo "files are in $ROOT"; exit 0; }
# python for compositing, music and tools
cd "$ROOT/work"; [ -d venv ] || python3 -m venv --system-site-packages venv
venv/bin/pip install -q numpy scipy soundfile opencv-python-headless pedalboard OpenEXR fonttools brotli skia-python potracer svgpathtools scikit-image onnxruntime
# blender as a module, for the 3d plates and the paper animals
cd "$ROOT/v2"; [ -d bl ] || uv venv -q --python 3.13 bl; uv pip install -q --python bl/bin/python bpy==5.3.1 numpy pillow
# recorded instruments : only the files that are used
cd "$ROOT/work/samples"
get(){ [ -d "$2" ] || git clone -q --filter=blob:none --no-checkout --depth 1 "https://github.com/$1/$2" "$2"; cat "$2".want* | sort -u | tr '\n' '\0' | git -C "$2" checkout HEAD --pathspec-from-file=- --pathspec-file-nul; }
get sgossner VSCO-2-CE; get sfzinstruments virtuosity_drums; get sfzinstruments dsmolken.double-bass; get nbrosowsky tonejs-instruments
cd "$ROOT/work/hy2" && npm ci --no-audit --no-fund
echo "ready : $ROOT    next: cd $ROOT/v2 && ./auto.sh"
