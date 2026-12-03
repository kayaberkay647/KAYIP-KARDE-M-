#!/bin/bash
# 4 paralel parça render + birleştirme   (BOLUM=02 → bolum02/)
cd "$(dirname "$0")/../animasyon"
BOLUM=${BOLUM:-01}; export BOLUM
if [ "$BOLUM" = "01" ]; then B=".."; else B="../bolum$BOLUM"; fi
TOPLAM=$(node -e "const z=require('$B/veri/zaman.json'); console.log(Math.round(z.toplam*z.fps))")
P=4; ADIM=$(( (TOPLAM + P - 1) / P ))
mkdir -p $B/cikti/parca
for i in $(seq 0 $((P-1))); do
  A=$((i*ADIM)); E=$(( (i+1)*ADIM )); [ $E -gt $TOPLAM ] && E=$TOPLAM
  node render.js --aralik $A $E --cikti $B/cikti/parca/p$i.mp4 &
done
wait
(cd $B/cikti/parca && ls p*.mp4 | sort | sed "s/^/file '/; s/$/'/" > liste.txt && ffmpeg -y -loglevel error -f concat -safe 0 -i liste.txt -c copy ../video_sessiz.mp4)
echo "RENDER TAMAM: $TOPLAM kare"
