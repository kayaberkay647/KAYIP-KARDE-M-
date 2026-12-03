// Ana döngü: kare(t) → tüm bölümü (hikâye + final) çizer.
const C = document.getElementById('ANA').getContext('2d');
let ALTYAZI_ACIK = true;
let _fin = null;
const FS = Z.finale_sure / 8.733;                                   // final çizim animasyonu, kalan süreye yayılır

function karart(c, a) { if (a <= .001) return; c.save(); c.globalAlpha = clamp(a); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }

function hikaye(c, t) {
  const sh0 = cekimBul(t), u = clamp((t - sh0.a) / (sh0.b - sh0.a)), S = Object.assign({}, sh0, sh0.f(t, u));
  sahneCiz(c, t, S, sh0.a, sh0.b);
  if (!S.tam) { toz(c, t, .55); c.drawImage(vinyet(), 0, 0); gren(c, Math.round(t * FPS), .045); }
  let k = 0; if (S.fi && t < sh0.a + S.fi) k = Math.max(k, 1 - smooth((t - sh0.a) / S.fi)); if (S.fo && t > sh0.b - S.fo) k = Math.max(k, smooth((t - (sh0.b - S.fo)) / S.fo));
  karart(c, k);
  if (ALTYAZI_ACIK) altyazi(c, t);
  filigran(c);
}

function kare(t) {
  const hs = Z.hikaye_son, c = C;
  if (t >= hs) { final(c, (t - hs) / FS); return; }
  hikaye(c, t);
  const gec = .32;
  if (t > hs - gec) {                                               // finale yumuşak geçiş (siyaha dalıp kâğıda)
    if (!_fin) _fin = tuval(W, H);
    const g = _fin.getContext('2d'); final(g, 0); const a = smooth((t - (hs - gec)) / gec); c.save(); c.globalAlpha = a; c.drawImage(_fin, 0, 0); c.restore();
  }
}

async function hazirla() {
  const y = ['700 58px "EB Garamond"', 'italic 700 58px "EB Garamond"', '600 52px "EB Garamond"', '600 38px "EB Garamond"', '400 78px "Patrick Hand"', '700 60px "Caveat"'];
  await Promise.all(y.map(f => document.fonts.load(f, 'abcçdefgğhıiİjklmnoöprsştuüvyzABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ?!.,…:')));
  await document.fonts.ready;
}
