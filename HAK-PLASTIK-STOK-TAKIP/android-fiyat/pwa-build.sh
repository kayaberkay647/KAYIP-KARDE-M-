#!/usr/bin/env bash
# HAK Fiyat Gör'ün iPhone (ve tarayıcı) sürümünü depo kökündeki docs/fiyat klasörüne hazırlar.
# GitHub Pages bu klasörü https://kayaberkay647.github.io/kayip-karde-m-/fiyat/ adresinde yayınlar.
# Kullanım: ./pwa-build.sh            (uygulama dosyaları)
#           ./pwa-build.sh --veri     (ayrıca uygulamadaki hazır listeyi ilk internet listesi yapar)
set -euo pipefail
cd "$(dirname "$0")"
OUT="$(git rev-parse --show-toplevel)/docs/fiyat"
mkdir -p "$OUT/veri"
A=app/assets
# Android'e özel hazır liste dosyası iPhone sürümünde yok: liste internetten gelir
sed '/<script src="urunler.js"><\/script>/d' "$A/index.html" > "$OUT/index.html"
cp "$A/xlsx.full.min.js" "$A/zxing.min.js" "$OUT/"
python3 - "$OUT" <<'PY'
import sys
from PIL import Image
out = sys.argv[1]
src = Image.open('../client/public/icon-512.png').convert('RGBA')
for n, s in (('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)):
    im = src.resize((s, s), Image.LANCZOS)
    if n == 'apple-touch-icon.png':  # iPhone saydam köşeleri siyah gösterir
        bg = Image.new('RGBA', (s, s), (14, 90, 138, 255)); bg.alpha_composite(im); im = bg.convert('RGB')
    im.save(f'{out}/{n}')
PY
cat > "$OUT/manifest.webmanifest" <<'J'
{
  "name": "HAK Fiyat Gör",
  "short_name": "HAK Fiyat",
  "lang": "tr",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#0e5a8a",
  "theme_color": "#0e5a8a",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
J
SURUM=$(cat "$OUT/index.html" "$OUT/xlsx.full.min.js" "$OUT/zxing.min.js" | sha1sum | cut -c1-10)
cat > "$OUT/sw.js" <<J
// HAK Fiyat Gör: uygulama dosyalarını telefonda saklar (internet yokken de açılır). Liste verisi buradan geçmez.
const SURUM = 'hak-fiyat-$SURUM';
const DOSYALAR = ['./', 'index.html', 'xlsx.full.min.js', 'zxing.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/veri/')) return;
  // Önce internetten en yeni sürüm; internet yoksa telefondaki kopya
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(SURUM).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
J
if [[ "${1:-}" == "--veri" ]]; then
  node - "$A/urunler.js" "$OUT/veri" <<'JS'
const fs = require('fs'), cp = require('child_process');
const [src, dir] = process.argv.slice(2);
const window = {}; eval(fs.readFileSync(src, 'utf8'));
const H = window.HAK_HAZIR, name = 'liste-' + H.tarih.replace(/[^0-9A-Za-z]/g, '-') + '.json';
fs.writeFileSync(`${dir}/${name}`, JSON.stringify({ tip: 'hak-fiyat-liste', surum: 1, tarih: H.tarih, dosya: H.dosya, urunler: H.urunler }));
const sha = cp.execSync(`git hash-object "${dir}/${name}"`).toString().trim();
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ tarih: H.tarih, dosya: name, toplam: H.urunler.length, sha }));
console.log('ilk liste:', name, H.urunler.length, 'ürün');
JS
fi
echo "Hazır: $OUT"
