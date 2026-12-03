# -*- coding: utf-8 -*-
"""
Adım 0b: üretilen repliklerin sesini ElevenLabs Scribe ile yazıya döker, senaryo metniyle karşılaştırır.
Eşleşmeyeni (telaffuz hatası, yutulan kelime) en çok 4 kez yeniden üretir.

Kullanım:
  python3 0b_ses_dogrula.py            # hepsini denetler, uyuşmayanı yeniden üretir
  python3 0b_ses_dogrula.py L24 L26    # yalnız bunlar
"""
import json, os, re, difflib, subprocess, sys, importlib.util, concurrent.futures as cf

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("uret", os.path.join(os.path.dirname(__file__), "0_ses_uret.py"))
uret = importlib.util.module_from_spec(spec); spec.loader.exec_module(uret)
ESIK = 0.9


def norm(s):
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = re.sub(r"\b20\b", "yirmi", re.sub(r"\b3\b", "üç", s)); s = s.replace("...", " ")
    return re.sub(r"[^a-zçğıöşü0-9 ]", "", s).split()


def yaziya(id_):
    p = os.path.join(uret.HAM, id_ + ".mp3")
    o = subprocess.run(["curl", "-sS", "--cacert", uret.CA, "-X", "POST", "https://api.elevenlabs.io/v1/speech-to-text",
                        "--form-string", "model_id=scribe_v1", "--form-string", "language_code=tur", "-F", f"file=@{p}"], capture_output=True, text=True).stdout
    try: return json.loads(o).get("text", "")
    except Exception: return ""


def benzerlik(r):
    return difflib.SequenceMatcher(None, norm(r["metin"]), norm(yaziya(r["id"]))).ratio()


def main():
    secili = {a for a in sys.argv[1:] if a.startswith("L")}
    liste = [r for r in uret.VERI["replikler"] if not secili or r["id"] in secili]
    with cf.ThreadPoolExecutor(6) as ex: puan = list(ex.map(benzerlik, liste))
    kotu = [r for r, p in zip(liste, puan) if p < ESIK]
    print(f"{len(liste) - len(kotu)}/{len(liste)} replik eşleşti; yeniden denenecek: {[r['id'] for r in kotu]}")
    for r in kotu:
        for deneme in range(4):
            sys.argv = ["0_ses_uret.py", r["id"]]; uret.main()
            p = benzerlik(r); print(f"   {r['id']} deneme {deneme + 1}: benzerlik {p:.2f}")
            if p >= ESIK: break


if __name__ == "__main__":
    main()
