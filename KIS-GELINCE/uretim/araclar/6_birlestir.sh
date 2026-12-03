#!/bin/bash
# Görüntü + ses → yayın dosyası (H.264 + AAC 48 kHz, faststart)   (BOLUM=02 → bolum02/)
cd "$(dirname "$0")/.."
BOLUM=${BOLUM:-01}
case "$BOLUM" in
  01) D="."; BASLIK="Kış Gelince — 1. Bölüm: Köyün Tek Kuralı" ;;
  02) D="bolum02"; BASLIK="Kış Gelince — 2. Bölüm: Yoklamada Okunmayan İsim" ;;
  *) D="bolum$BOLUM"; BASLIK="Kış Gelince — $((10#$BOLUM)). Bölüm" ;;
esac
OUT="$D/cikti/KIS-GELINCE_Bolum-$BOLUM.mp4"
ffmpeg -y -v error -i $D/cikti/video_sessiz.mp4 -i $D/cikti/ses_mix.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart -shortest \
  -metadata title="$BASLIK" "$OUT"
echo "Yazıldı: $OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$OUT"
