# -*- coding: utf-8 -*-
"""ElevenLabs API yardımcıları (anahtar ağ vekili tarafından eklenir)."""
import json, os, ssl, subprocess, urllib.request, urllib.error
import numpy as np

CA = "/root/.ccr/ca-bundle.crt"
CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()
TABAN = "https://api.elevenlabs.io"


def istek(yol, govde=None, yontem="GET", ham=False, zaman=240):
    h = {"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")}
    veri = json.dumps(govde).encode() if govde is not None else None
    req = urllib.request.Request(TABAN + yol, data=veri, headers=h, method=yontem)
    try:
        with urllib.request.urlopen(req, context=CTX, timeout=zaman) as r:
            b = r.read()
            return b if ham else json.loads(b)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code} {yol}: {e.read()[:400]!r}")


def abonelik():
    d = istek("/v1/user/subscription")
    return d["character_count"], d["character_limit"]


def tts(ses_id, metin, model="eleven_v4", stability=0.5, similarity=0.8, style=None, hiz=None,
        onceki=None, sonraki=None, tohum=None):
    vs = {"stability": stability, "similarity_boost": similarity}
    if style is not None: vs["style"] = style
    if hiz: vs["speed"] = hiz
    g = {"text": metin, "model_id": model, "voice_settings": vs, "language_code": "tr"}
    if onceki: g["previous_text"] = onceki
    if sonraki: g["next_text"] = sonraki
    if tohum is not None: g["seed"] = tohum
    return istek(f"/v1/text-to-speech/{ses_id}?output_format=mp3_44100_192", g, "POST", ham=True)


def efekt(aciklama, sure=None, etki=0.5, dongu=False):
    g = {"text": aciklama, "prompt_influence": etki, "model_id": "eleven_text_to_sound_v2"}
    if sure: g["duration_seconds"] = sure
    if dongu: g["loop"] = True
    return istek("/v1/sound-generation?output_format=mp3_44100_192", g, "POST", ham=True)


def oku_pcm(yol, sr=44100):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def konusma_araligi(x, sr=44100, esik_db=-38):
    """Sesin başladığı ve bittiği saniyeler (baştaki/sondaki sessizlik hariç)."""
    pen = int(sr * 0.02)
    n = len(x) // pen
    if n == 0: return 0.0, 0.0
    rms = np.sqrt((x[:n * pen].reshape(n, pen) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms)
    tepe = db.max()
    aktif = np.where(db > max(esik_db, tepe - 35))[0]
    if len(aktif) == 0: return 0.0, 0.0
    return aktif[0] * pen / sr, (aktif[-1] + 1) * pen / sr


def perde(x, sr=44100):
    """Sesli bölgelerde medyan temel frekans (Hz), basit otokorelasyon."""
    pen = int(sr * 0.04); adim = int(sr * 0.01)
    f0 = []
    for i in range(0, len(x) - pen, adim):
        s = x[i:i + pen]
        if np.sqrt((s ** 2).mean()) < 0.02: continue
        s = s - s.mean()
        ac = np.correlate(s, s, "full")[pen - 1:]
        lo, hi = int(sr / 500), int(sr / 70)
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]: f0.append(sr / k)
    return float(np.median(f0)) if f0 else 0.0
