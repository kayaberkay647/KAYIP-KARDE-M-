#!/bin/bash
# 4 paralel parça render + birleştirme
cd "$(dirname "$0")/../animasyon"
TOPLAM=$(node -e "const z=require('../veri/zaman.json'); console.log(Math.round(z.toplam*z.fps))")
P=4; ADIM=$(( (TOPLAM + P - 1) / P ))
mkdir -p ../cikti/parca
for i in $(seq 0 $((P-1))); do
  A=$((i*ADIM)); B=$(( (i+1)*ADIM )); [ $B -gt $TOPLAM ] && B=$TOPLAM
  node render.js --aralik $A $B --cikti ../cikti/parca/p$i.mp4 &
done
wait
ls ../cikti/parca/p*.mp4 | sort | sed "s/^/file '/; s/$/'/" | sed "s#'../cikti/parca/#'#" > ../cikti/parca/liste.txt
cd ../cikti/parca && ffmpeg -y -loglevel error -f concat -safe 0 -i liste.txt -c copy ../video_sessiz.mp4
echo "RENDER TAMAM: $TOPLAM kare"
