#!/usr/bin/env bash
# HAK Fiyat Gör Android uygulamasını (APK) derler.
# Kullanım: ANDROID_SDK=/sdk/yolu ./build.sh
# Gerekenler: Android SDK (platforms;android-34, build-tools;35.0.0), Java 17+.
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_SDK:?ANDROID_SDK ayarlayın}"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-34/android.jar"
VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0}"
OUT=build
rm -rf "$OUT" && mkdir -p "$OUT/classes" "$OUT/dex"

"$BT/aapt2" compile --dir app/res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$JAR" --manifest app/AndroidManifest.xml -A app/assets \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  "$OUT/res.zip"
javac -g:none -encoding UTF-8 --release 8 -classpath "$JAR" -d "$OUT/classes" $(find app/src -name "*.java") 2>&1 | grep -v "warning\|Note:" || true
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q -j ../base.apk classes.dex)
"$BT/zipalign" -p -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
"$BT/apksigner" sign --ks ../android/imza/hak-stok.jks --ks-pass pass:hakstok2026 --key-pass pass:hakstok2026 \
  --out "HAK-Fiyat-Gor.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify HAK-Fiyat-Gor.apk
rm -f HAK-Fiyat-Gor.apk.idsig
echo "Hazır: $(pwd)/HAK-Fiyat-Gor.apk"
