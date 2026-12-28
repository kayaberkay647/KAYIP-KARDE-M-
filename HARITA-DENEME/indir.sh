#!/bin/bash
# demo.py'nin ihtiyaç duyduğu dosyaları bu klasöre indirir
set -e
curl -sfL -o bm2.jpg https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-blue-marble.jpg
curl -sfL -o ulke50.json https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
curl -sfL -g -o rc.ttf 'https://raw.githubusercontent.com/google/fonts/main/ofl/robotocondensed/RobotoCondensed%5Bwght%5D.ttf'
curl -sfL -o sr.zip https://naturalearth.s3.amazonaws.com/10m_raster/SR_LR.zip
mkdir -p sr kr && unzip -p sr.zip SR_LR.tif > sr/sr.tif && rm sr.zip
# sonra: python3 demo.py 0/1  &&  ffmpeg -framerate 30 -i kr/%04d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p harita_deneme.mp4
