#!/bin/bash
# Rebuilds the working folder of the film in a fresh machine.
# usage: bash hangyodon-reel/setup.sh <work folder> <folder with the original photos, or -> <package .zip>
#   package : the zip with code and assets that came with the film (a zip of only its assets folder works too)
#   photos  : only needed to cut the photos out or to trace the font again.  The results are in the package, so "-" is fine.
set -e
SRC=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; ROOT=$(cd "$1" && pwd)
if [ "$2" = - ]; then PHOTOS="$ROOT/photos"; else PHOTOS=$(cd "$2" && pwd); fi
cp -rn "$SRC/v2" "$SRC/work" "$ROOT/"
grep -rlZ -e '@ROOT@' -e '@PHOTOS@' "$ROOT/v2" "$ROOT/work" --include='*.py' --include='*.js' --include='*.sh' | xargs -0 -r sed -i "s#@ROOT@#$ROOT#g;s#@PHOTOS@#$PHOTOS#g"
if [ -n "$3" ]; then
  if unzip -l "$3" 'assets/*' >/dev/null 2>&1; then T=$(mktemp -d "$ROOT/pack.XXXX"); unzip -qo "$3" 'assets/*' -d "$T"; cp -r "$T/assets/." "$ROOT/"; rm -rf "$T"
  else unzip -qo "$3" -d "$ROOT"; fi
fi
mkdir -p "$ROOT/work/hy2/public" "$ROOT/v2/out" "$ROOT/v2/seq" "$ROOT/v2/plates" "$ROOT/v2/dbg"
[ -n "$FILES_ONLY" ] && { echo "files are in $ROOT"; exit 0; }
# python for compositing, music and tools
cd "$ROOT/work"; [ -d venv ] || python3 -m venv --system-site-packages venv
venv/bin/pip install -q numpy scipy soundfile opencv-python-headless pedalboard OpenEXR fonttools brotli svgpathtools scikit-image onnxruntime
# blender as a module, for the 3d plates and the paper animals
cd "$ROOT/v2"; [ -d bl ] || uv venv -q --python 3.13 bl; uv pip install -q --python bl/bin/python bpy==5.3.1 numpy pillow
# recorded instruments : only to change the music, the finished mix is in the package.  MUSIC=1 fetches the files that are used, more than 1 GB
if [ -n "$MUSIC" ]; then
  cd "$ROOT/work/samples"
  get(){ [ -d "$2" ] || git clone -q --filter=blob:none --no-checkout --depth 1 "https://github.com/$1/$2" "$2"; cat "$2".want* | sort -u | tr '\n' '\0' | git -C "$2" -c gc.auto=0 -c maintenance.auto=false checkout -q HEAD --pathspec-from-file=- --pathspec-file-nul; }
  get sgossner VSCO-2-CE; get sfzinstruments virtuosity_drums; get sfzinstruments dsmolken.double-bass; get nbrosowsky tonejs-instruments
fi
cd "$ROOT/work/hy2" && npm ci --no-audit --no-fund
echo "ready : $ROOT    next: see PROGRESS.md"
