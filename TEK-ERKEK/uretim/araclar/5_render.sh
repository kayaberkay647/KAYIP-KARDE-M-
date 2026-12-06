#!/bin/bash
# TEK ERKEK — 4 parçalı paralel render + birleştirme + ses
set -e
cd "$(dirname "$0")/../animasyon"
CIKTI=../cikti
N=$(python3 -c "import json,math;print(math.ceil(json.load(open('../veri/zaman.json'))['toplam']*30))")
P=4; ADIM=$(( (N + P - 1) / P ))
rm -f $CIKTI/parca_*.mp4 $CIKTI/liste.txt
for i in $(seq 0 $((P-1))); do
  node render.js --aralik $((i*ADIM)) $(((i+1)*ADIM)) --cikti $CIKTI/parca_$i.mp4 > $CIKTI/render_$i.log 2>&1 &
done
wait
for i in $(seq 0 $((P-1))); do echo "file 'parca_$i.mp4'" >> $CIKTI/liste.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $CIKTI/liste.txt -c copy $CIKTI/goruntu.mp4
ffmpeg -y -loglevel error -i $CIKTI/goruntu.mp4 -i $CIKTI/ses_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest \
  -metadata title="Dünyadaki Tek Erkek Sensin — Bölüm 1" -movflags +faststart $CIKTI/TEK-ERKEK_Bolum-1.mp4
rm -f $CIKTI/parca_*.mp4 $CIKTI/liste.txt
echo "hazır: $CIKTI/TEK-ERKEK_Bolum-1.mp4"
