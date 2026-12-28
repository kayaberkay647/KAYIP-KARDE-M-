#!/bin/bash
# Büyük veri dosyalarını indirir ve dokuyu hazırlar (yapim klasöründe çalıştır). Gerekenler: pip install numba opencv-python-headless pillow
set -e
G=$(mktemp -d); mkdir -p veri
curl -sfL -o $G/dunya.jpg https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-blue-marble.jpg
curl -sfL -o veri/ulke50.json https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
curl -sfL -g -o veri/rc.ttf 'https://raw.githubusercontent.com/google/fonts/main/ofl/robotocondensed/RobotoCondensed%5Bwght%5D.ttf'
curl -sfL -o $G/sr.zip https://naturalearth.s3.amazonaws.com/10m_raster/SR_LR.zip && unzip -p $G/sr.zip SR_LR.tif > $G/kabartma.tif
python3 doku.py $G/dunya.jpg $G/kabartma.tif
# Sıra: zaman.py ses.wav -> yerlesim.py -> sahneler.py r 0-9999 cikti.mp4 ; ses.py + miks.sh
