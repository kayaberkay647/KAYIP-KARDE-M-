# -*- coding: utf-8 -*-
"""Adım 1b: İşlenmiş replikleri perdeyi koruyarak hızlandırır (bir kez uygulanır), seslendirme.json'u günceller."""
import json, os, subprocess, sys
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YAVAS_KALSIN = {"L12", "L14", "L29", "L34", "L35", "L39", "L53", "L54"}   # dramatik replikler
HIZ = 1.07
p = os.path.join(KOK, "veri", "seslendirme.json")
rapor = json.load(open(p, encoding="utf-8"))
for k, v in sorted(rapor.items()):
    hiz = 1.0 if k in YAVAS_KALSIN else HIZ
    if v.get("tempo") == hiz or hiz == 1.0:
        v.setdefault("tempo", 1.0); continue
    yol = os.path.join(KOK, "ses", "diyalog", k + ".wav"); gec = yol + ".tmp.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", yol, "-af", f"rubberband=tempo={hiz}:pitchq=quality",
                    "-c:a", "pcm_s16le", gec], check=True)
    os.replace(gec, yol)
    s = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", yol],
                             capture_output=True, text=True).stdout)
    v["kelimeler"] = [dict(k=w["k"], a=round(w["a"] / hiz, 3), b=round(w["b"] / hiz, 3)) for w in v["kelimeler"]]
    v["sure"], v["tempo"] = round(s, 3), hiz
    print(k, "→", v["sure"])
json.dump(rapor, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
