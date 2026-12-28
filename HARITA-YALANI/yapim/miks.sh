#!/bin/bash
# kullanım: miks.sh ham.wav efekt.wav cikti.wav  -> anlatıcı sesi temizlenir, yükseltilir, efektler altına eklenir
set -e
Z="atrim=0.18:38.36,asetpts=PTS-STARTPTS,highpass=f=80,afftdn=nr=10:nf=-50,equalizer=f=280:t=q:w=1.1:g=-2,equalizer=f=3400:t=q:w=1:g=2.5,acompressor=threshold=-30dB:ratio=3:attack=8:release=140:makeup=1"
I=$(ffmpeg -nostats -i "$1" -af "$Z,ebur128" -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
K=$(python3 -c "print(round(-13.8-($I),2))"); echo "ara ses $I LUFS, kazanç $K dB"
ffmpeg -y -loglevel error -i "$1" -i "$2" -filter_complex "[0]$Z,volume=${K}dB,afade=t=in:d=0.02,afade=t=out:st=37.9:d=0.25[a];[1]volume=-3dB[b];[a][b]amix=inputs=2:normalize=0,aresample=192000,alimiter=limit=0.84:level=disabled:attack=2:release=60,aresample=48000,pan=stereo|c0=c0|c1=c0[o]" -map "[o]" -c:a pcm_s16le "$3"
