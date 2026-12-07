#!/bin/bash
# KAPICI DAİRESİ — görüntü + ses → yayın dosyası (H.264 + AAC 48 kHz, faststart)   (BOLUM=01 → bolum01/)
cd "$(dirname "$0")/.."
BOLUM=${BOLUM:-01}
case "$BOLUM" in
  01) BASLIK="Kapıcı Dairesi — 1. Bölüm: Çöpünü Unutma" ;;
  02) BASLIK="Kapıcı Dairesi — 2. Bölüm: Kazan Dairesi" ;;
  03) BASLIK="Kapıcı Dairesi — 3. Bölüm: Satılık Daire" ;;
  04) BASLIK="Kapıcı Dairesi — 4. Bölüm: Yeni Kapıcı" ;;
  05) BASLIK="Kapıcı Dairesi — 5. Bölüm: Son Torba" ;;
  06) BASLIK="Kapıcı Dairesi — 2. Sezon, 1. Bölüm: Altıncı Kat" ;;
  *) BASLIK="Kapıcı Dairesi — $((10#$BOLUM)). Bölüm" ;;
esac
D="bolum$BOLUM"
OUT="$D/cikti/KAPICI-DAIRESI_Bolum-$BOLUM.mp4"
[ "$BOLUM" = "06" ] && OUT="$D/cikti/KAPICI-DAIRESI_S2-Bolum-01.mp4"
# SINIR=10M: görüntüyü bit hızı tavanıyla yeniden kodlar (gece kaydı greni dosyayı şişirdiğinde; 2. bölümde kullanıldı)
if [ -n "$SINIR" ]; then VK="-c:v libx264 -preset slow -crf 16 -tune animation -maxrate $SINIR -bufsize $((${SINIR%M} * 2))M -pix_fmt yuv420p -profile:v high"; else VK="-c:v copy"; fi
ffmpeg -y -v error -i $D/cikti/video_sessiz.mp4 -i $D/cikti/ses_mix.wav -map 0:v:0 -map 1:a:0 \
  $VK -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart -shortest \
  -metadata title="$BASLIK" "$OUT"
echo "Yazıldı: $OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$OUT"
