#!/bin/bash
# The 3D pictures of the film.  Finished files are skipped, so it can be stopped and started again.
# usage: ./all3d.sh [office] [sea] [wake] [leap] [abyss]        nothing named = everything (several hours on 4 cores)
cd "$(dirname "$0")"; B=bl/bin/python; mkdir -p plates seq
pl(){ $B b3d/plates.py "$1" "$2" "$3" >> plates/all.log 2>&1; }
ev(){ seq -s, $1 $2 $3; }
for w in ${*:-office sea wake leap abyss}; do
  case $w in
    office)
      [ -s plates/z_rainE.exr ] || $B b3d/depth.py >> plates/all.log 2>&1
      [ -s plates/z_sun.exr ] || $B b3d/depth_sun.py >> plates/all.log 2>&1
      for n in m_rain m_rainN m_rainE m_lm m_lmN m_sun m_sunN m_sunE; do pl $n 80 24; done          # the desk from the front
      for n in k_sun k_sunM k_rain v_0 v_1 v_2 v_3 v_4 v_5 v_6 c_0 c_1 c_2 c_3 c_4 c_5; do pl $n 95 24; done      # calendar, growing paper piles, mouse clicks
      for n in w_m w_v x_L x_R x_cal x_mon; do pl $n 60 24; done                                    # window glass and what stands in front
      [ -s plates/flip_29.png ] || pl flip 95 20
      [ -s plates/clf_08.png ] || pl clock 100 20;;
    sea)
      $B b3d/dive_render.py $PWD/seq/real 75 8 0 152 1 >> seq/real.log 2>&1                         # the open sea
      $B b3d/dive_aov.py $PWD/seq/aov 252 1080 1 >> seq/aov.log 2>&1;;                              # shapes, normals, ids for the drawn styles
    wake) $B b3d/wake_render.py $PWD/seq/wake 75 8 23 171 1 >> seq/wake.log 2>&1;;                  # the stationery wakes up
    leap) KS=$(ev 0 1 8),$(ev 10 2 16),$(ev 20 4 72),$(ev 74 2 86),$(ev 87 1 91) $B b3d/leap_render.py $PWD/seq/leap 75 8 0 92 1 >> seq/leap.log 2>&1;;
    abyss) KS=$(ev 0 1 6),$(ev 8 2 28),$(ev 29 1 42),$(ev 44 2 56),57,58,$(ev 60 2 76),$(ev 77 1 93) $B b3d/abyss_render.py $PWD/seq/abyss 75 8 0 94 1 >> seq/abyss.log 2>&1;;
    *) echo "unknown: $w"; exit 1;;
  esac
  echo "done $w"
done
