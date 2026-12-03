#!/bin/bash
# Görüntü + ses → yayın dosyası (H.264 + AAC 48 kHz, faststart)
cd "$(dirname "$0")/.."
OUT="cikti/KIS-GELINCE_Bolum-01.mp4"
ffmpeg -y -v error -i cikti/video_sessiz.mp4 -i cikti/ses_mix.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart -shortest \
  -metadata title="Kış Gelince — 1. Bölüm: Köyün Tek Kuralı" "$OUT"
echo "Yazıldı: $OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$OUT"
