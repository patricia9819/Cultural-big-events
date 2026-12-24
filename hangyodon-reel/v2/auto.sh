#!/bin/bash
# Runs everything that is left, in the right order. Safe to start again at any time: finished frames and plates are skipped.
# usage: nohup setsid ./auto.sh &      log: auto.log
cd "$(dirname "$0")"; V=$PWD; P=../work/venv/bin/python; NP=${NP:-3}
log(){ echo "$(date -u +%H:%M:%S) $*" >> auto.log; }
need(){ local f; for f in "$@"; do [ -s "$f" ] || return 1; done; }
full(){ local i n; for i in $(seq $1 $2); do printf -v n %04d $i; [ -s out/$n.jpg ] || return 1; done; }
declare -A R=([office]="0 671" [flood]="672 1119" [deep]="2128 2351" [rise]="2352 2799" [back]="2800 3135")
comp(){ local n; for n in 1 2 3; do $P py/render.py "$1" "$2" "$NP" >> auto_comp.log 2>&1 && { log "ok $1 $2"; return 0; }; log "retry $1 $2"; sleep 3; done; log "FAILED $1 $2"; return 1; }
log start
T="flood rise deep back office"; W=0
while [ -n "$T" ]; do
  L=""; D=0
  for t in $T; do
    full ${R[$t]} && { log "$t has all its frames"; D=1; continue; }
    case $t in
      office) need plates/{flip_29,w_v,w_m,x_L,x_R,m_rainN,m_lm,m_lmN,v_6,c_5,k_rain}.png && { sleep 4; [ -d plates/flipnew ] || $P py/flipgain.py >> auto.log 2>&1; comp office_comp 0:672; D=1; continue; };;
      flood)  need plates/{w_m,m_rainE,m_rainN,m_lm}.png seq/wake/0171.exr && { sleep 4; comp flood_comp 672:1120; D=1; continue; };;
      rise)   need seq/leap/0091.exr && { sleep 4; comp rise_comp 2352:2800; D=1; continue; };;
      deep)   need seq/abyss/0093.exr && { sleep 4; comp deep_comp 2128:2352; D=1; continue; };;
      back)   need plates/{m_sun,m_sunN,m_sunE,cl_0,cl_1,clf_08}.png seq/wake/0170.exr && { sleep 4; comp back_comp 2800:3136; D=1; continue; };;
    esac
    L="$L $t"
  done
  T="${L# }"; [ $D = 0 ] && { [ $W = 0 ] && log "waiting for the 3D pictures of: $T (made by ./all3d.sh, see PROGRESS.md)"; sleep 10; W=$((W+1)); }
  [ $W -gt 1500 ] && { log "gave up waiting for: $T"; break; }
done
while pgrep -f "^../work/venv/bin/python py/dive_comp.py" >/dev/null; do sleep 5; done
$P py/dive_comp.py seq/dive 56:1064 3 >> seq/dive.log 2>&1
$P py/render.py end_comp 3136:3584 3 >> auto_comp.log 2>&1
for i in $(seq 1120 2127); do ln -f seq/dive/$(printf %04d $((i-1120))).jpg out/$i.jpg 2>/dev/null; done
M=""; for i in $(seq 0 3583); do printf -v n %04d $i; [ -s out/$n.jpg ] || M="$M $i"; done
[ -n "$M" ] && { log "missing frames:$M"; exit 1; }
log "all 3584 frames are there"; ./assemble.sh >> auto.log 2>&1; log end
