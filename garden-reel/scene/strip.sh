#!/bin/sh
# 試拍：strip.sh 幕名 開始 結束 張數 [寬] [輸出名]
S=$1; A=$2; B=$3; N=$4; W=${5:-270}; O=${6:-$S}; P=${PORT:-7802}
curl -s --data-binary "film.size($W,Math.round($W*16/9)); if(window.F||film.id!=='$S'||film.t>$A) film.load('$S'); const T=[]; for(let i=0;i<$N;i++){ const t=$N>1?$A+($B-$A)*i/($N-1):$A; film.seek(t); const a=performance.now(); film.render(); flush(); T.push(Math.round(performance.now()-a)); await save('$O'+'_'+String(i).padStart(2,'0')+'.jpg',cv2()); } function cv2(){return document.getElementById('c').toDataURL('image/jpeg',.92)} return T.join(' ');" localhost:$P/run
