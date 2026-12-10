# -*- coding: utf-8 -*-
"""Senaryo md'sindeki çekim tablolarından replik listesini çıkarır → bolumNN/veri/replikler.json
Kullanım: BOLUM=04 python3 araclar/replik_cikar.py ../senaryo/Bolum-04-Yeni-Kapici.md
Duygu etiketleri ve ses işlemleri bolumNN/plan.py içindeki TTS_ETIKET ve ISLE sözlüklerinden gelir;
TTS_METIN ile seslendirilen metin altyazıdan farklı yazılabilir (ör. "23.00" → "yirmi üçte")."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import yol as Y

md = open(sys.argv[1], encoding="utf-8").read()
P = Y.plan()
sesler = dict(P.SESLER)  # karakter sesleri bolumNN/plan.py içinde
KIM = {"ZELAL": "ZELAL", "BABA": "BABA", "ANNE": "ANNE", "HÜSNÜ": "HUSNU", "HATİCE": "HATICE", "BERFİN": "BERFIN", "ÖĞRETMEN": "OGRETMEN", "FADİME": "FADIME", "GÜLİZAR": "GULIZAR", "ŞİRİN": "SIRIN", "JANDARMA": "JANDARMA"}
out = []
for satir in md.splitlines():
    m = re.match(r"\|\s*(\d+)\s*\|[^|]*\|\s*(.*?)\s*\|", satir)
    if not m:
        continue
    no, rep = int(m.group(1)), m.group(2)
    r = re.match(r"\*\*(\w+)(?: \(([^)]*)\))?:\*\* \"(.+)\"$", rep)
    if r:
        r = (r.group(1), r.group(3), r.group(2) or "")
    else:
        r = re.match(r"\*(\w+) \(iç ses\): \"(.+)\"\*$", rep)
        r = (r.group(1), r.group(2), "ic") if r else None
    if not r:
        continue
    kim, metin, nasil = KIM[r[0]], r[1], r[2]
    rid = f"L{no:02d}"
    tts_metin = P.TTS_METIN.get(rid, metin.replace(" / ", " "))
    d = dict(id=rid, cekim=no, kim=kim, tur="ic" if rep.startswith("*") and not rep.startswith("**") else "konusma",
             altyazi=metin, tts=(f"[{P.TTS_ETIKET[rid]}] {tts_metin}" if P.TTS_ETIKET.get(rid) else tts_metin))
    if "kapının ardından" in nasil:  # kapının ardından duyulan ses: boğuk (4_mix.py)
        d["isle"] = "kapi"
    if rid in P.ISLE:
        d["isle"] = P.ISLE[rid]
    out.append(d)
os.makedirs(Y.VERI, exist_ok=True)
json.dump(dict(sesler=sesler, replikler=out), open(os.path.join(Y.VERI, "replikler.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
eksik = [d["id"] for d in out if not d["tts"]]
print(len(out), "replik ·", sum(len(d["tts"]) for d in out), "karakter")
