# -*- coding: utf-8 -*-
"""
SOFRADA BİR KİŞİ FAZLA — 1. Bölüm
Adım 1: repliklerin zaman çizelgesini kurar.
  - her replik 'once' sessizliğiyle art arda dizilir (konuşma başlangıcı = ölçülen ses başlangıcı)
  - kelime zamanları ölçülen ses aralığına oturtulur → altyazı cümleleri
  - 30 fps ağız şekli + açıklığı (ses zarfı + harflerden ünlü şekli)
Çıktı: veri/zaman.json  ve  animasyon/veri/zaman.js  (tarayıcıdaki animasyon bunu okur)
"""
import json, os, re, subprocess, bisect
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAM = os.path.join(KOK, "ses", "diyalog", "ham")
V = json.load(open(os.path.join(KOK, "veri", "replikler.json"), encoding="utf-8"))["replikler"]
RAPOR = json.load(open(os.path.join(HAM, "rapor.json"), encoding="utf-8"))
FPS = 30
TOPLAM = 150.0
DIZI_SONU_BEKLEME = 1.2      # son replikten sonra finale kadar sessiz tepki
UNLU = {"a": 2, "ı": 2, "e": 1, "i": 1, "o": 3, "ö": 3, "u": 3, "ü": 3, "â": 2, "î": 1, "û": 3}
DUDAK = set("mbp")


def zarf(yol):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", "22050", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); sr = 22050
    n = int(len(x) / sr * FPS) + 1; win = int(sr / FPS * 1.6); out = np.zeros(n)
    for i in range(n):
        a = int(i / FPS * sr) - win // 2; seg = x[max(a, 0):max(a, 0) + win]
        out[i] = np.sqrt(np.mean(seg ** 2)) if len(seg) else 0
    return out


def cumleler(kel):
    """Kelimeleri altyazı cümlelerine böler: önce cümle sınırları (. ? ! … ve iki nokta), sonra 30 karakteri aşanları dengeli ikiye."""
    def metin(g): return " ".join(w["w"] for w in g)
    seg, cur = [], []
    for k in kel:
        cur.append(k)
        if k["w"][-1] in ".?!…:" or k["w"].endswith("..."): seg.append(cur); cur = []
    if cur: seg.append(cur)
    out = []
    for g in seg:
        parcalar = [g]
        while True:
            uzun = [p for p in parcalar if len(metin(p)) > 36 and len(p) > 1]
            if not uzun: break
            p = uzun[0]; i = parcalar.index(p); toplam = len(metin(p)); orta = toplam / 2
            en, en_fark = 1, 1e9; ilerle = 0
            for j in range(1, len(p)):
                ilerle = len(metin(p[:j])); fark = abs(ilerle - orta) - (6 if p[j - 1]["w"][-1] == "," else 0)
                if fark < en_fark: en, en_fark = j, fark
            parcalar[i:i + 1] = [p[:en], p[en:]]
        out += parcalar
    return out


def main():
    t = 0.0; satirlar = []
    for r in V:
        rp = RAPOR[r["id"]]
        t0 = t + r["once"]; t1 = t0 + rp["sure"]
        dosya_baslangic = t0 - rp["bas"]                       # mp3'ün sahnede başladığı an
        kel = json.load(open(os.path.join(HAM, r["id"] + ".json"), encoding="utf-8"))
        # kelime zamanlarını ölçülen konuşma aralığına oturt
        a0, a1 = kel[0]["t0"], kel[-1]["t1"]; ol = (rp["son"] - rp["bas"]) / max(a1 - a0, 1e-3)
        kk = [dict(w=w["w"], t0=round(t0 + (w["t0"] - a0) * ol, 3), t1=round(t0 + (w["t1"] - a0) * ol, 3)) for w in kel]
        ph = cumleler(kk); fr = []
        for i, p in enumerate(ph):
            s = p[0]["t0"] - 0.05; e = p[-1]["t1"] + 0.28
            if i + 1 < len(ph): e = min(e, ph[i + 1][0]["t0"] - 0.02)
            fr.append(dict(t0=round(s, 3), t1=round(e + (0.35 if i + 1 == len(ph) else 0), 3), metin=" ".join(w["w"] for w in p)))
        satir = dict(id=r["id"], kim=r["kim"], tip=r["tip"], sahne=r["sahne"], t0=round(t0, 3), t1=round(t1, 3), dosya_t0=round(dosya_baslangic, 3), metin=r["metin"], kelimeler=kk, cumleler=fr)
        if r["tip"] in ("diy", "video"):
            # ağız: ses zarfı + harf şekli
            z = zarf(os.path.join(HAM, r["id"] + ".mp3")); p95 = np.percentile(z[z > 0.004], 95) if (z > 0.004).any() else 1
            chars = []
            for w in kk:
                n = len(w["w"]); d = (w["t1"] - w["t0"]) / max(n, 1)
                for j, c in enumerate(w["w"].lower()): chars.append((w["t0"] + j * d, c))
            ts = [c[0] for c in chars]; sek = []
            for f in range(int(np.floor(rp["bas"] * FPS)), int(np.ceil(rp["son"] * FPS)) + 1):
                ft = f / FPS + t0 - rp["bas"]                    # sahne zamanı
                zi = min(int((ft - dosya_baslangic) * FPS), len(z) - 1)
                acik = min(1.0, (z[zi] / p95) ** 0.75) if z[zi] > 0.004 else 0.0
                k = bisect.bisect_right(ts, ft) - 1; sh = 0
                if 0 <= k < len(chars):
                    c = chars[k][1]
                    if c in UNLU: sh = UNLU[c]
                    elif c in DUDAK and acik < 0.5: sh = 0; acik = 0.0
                    else:
                        j = k
                        while j < min(k + 4, len(chars)) and chars[j][1] not in UNLU: j += 1
                        sh = UNLU.get(chars[j][1], 1) if j < len(chars) else 1; acik *= 0.6
                if acik < 0.1: sh = 0; acik = 0.0
                sek.append([int(sh), int(round(acik * 9))])
            f0 = int(np.floor(rp["bas"] * FPS))
            satir["agiz"] = sek                                   # sek[i] → sahne karesi agiz_kare0 + i
            satir["agiz_kare0"] = int(round((f0 / FPS + dosya_baslangic) * FPS))
        satirlar.append(satir); t = t1
    hikaye_son = t + DIZI_SONU_BEKLEME
    d = dict(fps=FPS, toplam=TOPLAM, hikaye_son=round(hikaye_son, 3), finale_sure=round(TOPLAM - hikaye_son, 3), satirlar=satirlar)
    json.dump(d, open(os.path.join(KOK, "veri", "zaman.json"), "w", encoding="utf-8"), ensure_ascii=False)
    os.makedirs(os.path.join(KOK, "animasyon", "veri"), exist_ok=True)
    open(os.path.join(KOK, "animasyon", "veri", "zaman.js"), "w", encoding="utf-8").write("window.ZAMAN=" + json.dumps(d, ensure_ascii=False) + ";")
    print(f"Hikâye sonu {hikaye_son:.1f} sn · finale {TOPLAM - hikaye_son:.1f} sn · {len(satirlar)} replik")
    for s in satirlar: print(f"  {s['id']} {s['kim']:6s} {s['tip']:5s} {s['t0']:6.2f}–{s['t1']:6.2f}  {len(s['cumleler'])} cümle  «{s['metin'][:40]}»")


if __name__ == "__main__":
    main()
