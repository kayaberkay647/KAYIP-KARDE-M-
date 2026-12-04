# -*- coding: utf-8 -*-
"""
MİLYONLUK SORU — 1. Bölüm
Adım 1: ElevenLabs repliklerini işler, videodaki yerlerine koyar, dudak senkronu ve altyazı üretir.

Girdi : ses/diyalog/elevenlabs/Lxx.mp3 + Lxx.json (karakter hizalaması, 0_elevenlabs_uret.py)
Çıktı : ses/diyalog/islenmis/Lxx_KIM.wav     → mekân akustiği eklenmiş replik (48 kHz)
        ses/diyalog_yerlesim.json            → her repliğin başlama saniyesi (miks betiği okur)
        animasyon/veri/diyalog.js            → altyazı + kare başına ağız açıklığı/şekli
        altyazi/milyonluk_soru_bolum_01.srt

Replik zamanları aşağıdaki REPLIKLER tablosundadır (t = sesin başladığı saniye).
Kullanım: python3 1_diyalog_uret.py
"""
import json, math, os, re, subprocess
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ELEVEN = os.path.join(KOK, "ses", "diyalog", "elevenlabs")
ISL = os.path.join(KOK, "ses", "diyalog", "islenmis")
SR = 48000
FPS = 30

# id, kim, t (sn), ortam, altyazı (ekranda görünen yazım)
REPLIKLER = [
    # SAHNE 01 · karanlık stüdyo
    ("L01", "TARIK", 0.80, "dis_ses", "Bir soru... Bir hayat... Ve tam bir milyon lira."),
    # SAHNE 02 · stüdyo geniş plan
    ("L02", "TARIK", 8.40, "studyo", "İyi akşamlar! Milyonluk Soru'ya hoş geldiniz!"),
    ("L03", "TARIK", 11.90, "studyo", "Bu akşamki yarışmacımız Ankara'dan... Dolmuş şoförü Hasan Yıldız!"),
    # SAHNE 03 · masa
    ("L04", "TARIK", 20.40, "studyo", "Hasan Bey, hoş geldiniz. Heyecanlı mısınız?"),
    ("L05", "HASAN", 23.80, "studyo", "Hocam, otuz yıldır direksiyon sallıyorum. Ama bu koltuk beni daha çok sallıyor!"),
    ("L06", "TARIK", 31.20, "studyo", "Milyonu kazanırsanız ne yapacaksınız?"),
    ("L07", "HASAN", 33.90, "studyo", "Kızım Zeynep tıp fakültesini kazandı. Okulu yarım kalmasın istiyorum."),
    ("L08", "ZEYNEP", 39.20, "seyirci", "Baba, sen yaparsın!"),
    # SAHNE 04 · soru 1
    ("L09", "TARIK", 42.60, "studyo", "Bin lira için ilk soru geliyor. Hangisi bir meyve değildir?"),
    ("L10", "HASAN", 47.90, "studyo", "Hocam, patatese meyve diyen manavı dolmuşuma almam! C!"),
    ("L11", "TARIK", 53.60, "studyo", "Doğru!"),
    # SAHNE 05 · hızlı kurgu
    ("L12", "HASAN", 56.20, "studyo", "Göl olur! A!"),
    ("L13", "HASAN", 59.60, "studyo", "Mars! B!"),
    ("L14", "HASAN", 62.90, "studyo", "Bin dört yüz elli üç! Direksiyon bende!"),
    # SAHNE 06 · baraj
    ("L15", "TARIK", 67.20, "studyo", "Hasan Bey, ilk barajdasınız. Bilirseniz on bin lira garanti. Bilemezseniz... eli boş dönersiniz."),
    ("L16", "HASAN", 77.00, "studyo", "Ahtapot mu? Hocam, ben hamsiyi bile tavada görürüm!"),
    # SAHNE 07 · panik ve joker
    ("L17", "HASAN", 82.60, "studyo", "Hay Allah'ım... Sekiz kolu var, onu biliyorum. Ama kalbi..."),
    ("L18", "TARIK", 87.90, "studyo", "Üç jokeriniz de duruyor Hasan Bey."),
    ("L19", "HASAN", 90.00, "studyo", "Yarı yarıya, hocam! İki şık gitsin, kafam rahatlasın."),
    # SAHNE 08 · yarı yarıya
    ("L20", "HASAN", 95.00, "studyo", "İki mi, üç mü... Eyvah, en zoru kaldı!"),
    ("L21", "TARIK", 100.30, "studyo", "Ahtapotu bilmem ama sizin bir kalbiniz var. O ne diyor?"),
    # SAHNE 09 · hatıra
    ("L22", "HASAN", 105.60, "studyo", "Bir dakika... Zeynep geçen ay belgesel izliyordu..."),
    ("L23", "ZEYNEP", 110.30, "hatira", "Baba, bak! Ahtapotun kalbi bizden iki tane fazlaymış!"),
    # SAHNE 10 · karar
    ("L24", "HASAN", 115.20, "studyo", "Bizim bir kalbimiz var... İki fazla... Üç! C, hocam! Son kararım!"),
    ("L25", "TARIK", 120.20, "studyo", "C... Üç kalp. Kilitliyoruz."),
    ("L26", "HASAN", 123.90, "studyo", "Hocam... Ya Zeynep 'iki tane' dediyse?"),
    # SAHNE 11 · açıklama öncesi
    ("L27", "TARIK", 128.60, "studyo", "Hasan Bey... Bu stüdyoda nice yarışmacı bu basamakta veda etti."),
    ("L28", "TARIK", 139.80, "studyo", "Ve doğru cevap..."),
]
# Sahne bitişleri (taşma kontrolü için)
SAHNE_BITIS = [8, 20, 42.4, 55.0, 66.8, 82.3, 94.2, 105.4, 114.8, 127.4, 142.4, 150]


def oku(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(ham, dtype=np.float32).astype(np.float64)


def filtre(x, tip, f, sira=2):
    b, a = signal.butter(sira, f / (SR / 2), tip); return signal.lfilter(b, a, x)


def yanki_ir(sure, sonum, parlak=0.5, tohum=1):
    rng = np.random.default_rng(tohum)
    n = int(sure * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 6.9 / sonum)
    b, a = signal.butter(1, (1500 + 7000 * parlak) / (SR / 2), "low")
    ir = signal.lfilter(b, a, ir)
    ir[: int(0.008 * SR)] *= np.linspace(0, 1, int(0.008 * SR))
    return ir / np.sqrt(np.sum(ir ** 2))


def yanki(x, ir, islak):
    w = signal.fftconvolve(x, ir)
    y = np.zeros(len(w)); y[: len(x)] += x * (1 - islak * 0.4)
    return y + w * islak


def ortam_isle(x, ortam):
    if ortam == "dis_ses":       # sunucunun dış sesi: büyük, boş stüdyoda hafif kuyruk
        return yanki(x, yanki_ir(2.4, 1.9, 0.45, 3), 0.22)
    if ortam == "seyirci":       # seyirci sırasından sesleniyor: biraz uzak, salon yankısı
        y = filtre(filtre(x, "high", 170), "low", 6500)
        return yanki(y * 0.8, yanki_ir(1.8, 1.4, 0.4, 7), 0.42)
    if ortam == "hatira":        # hatıra: yumuşak, tizleri kısık, rüya gibi yankı
        y = filtre(filtre(x, "high", 220), "low", 4800)
        return yanki(y, yanki_ir(2.0, 1.6, 0.25, 9), 0.38)
    # stüdyo: yakın yaka mikrofonu, çok hafif oda
    return yanki(x, yanki_ir(1.0, 0.55, 0.5, 2), 0.07)


# --- dudak senkronu ---------------------------------------------------------
UNLU = set("aeıioöuüâîû")
def harf_viseme(h):
    h = h.lower()
    if h in "aâ": return "A"
    if h in "ei": return "E"
    if h in "ıî": return "I"
    if h in "oö": return "O"
    if h in "uüû": return "U"
    if h in "mbp": return "M"
    if h in "fv": return "F"
    if h in "şçcj": return "S"
    return "C"


def hizalama_kelimeleri(al, kirp):
    """ElevenLabs karakter hizalamasından (köşeli parantezli etiketler atılarak) harf ve kelime zamanları."""
    ch = al.get("characters", []); a = al.get("character_start_times_seconds", []); b = al.get("character_end_times_seconds", [])
    harfler, kelimeler, ic, kel = [], [], False, None
    for c, s, e in zip(ch, a, b):
        s -= kirp; e -= kirp
        if c == "[": ic = True; continue
        if c == "]": ic = False; continue
        if ic: continue
        if c.isalpha() or c in "'’":
            if c.isalpha(): harfler.append((s, e, c))
            if kel is None: kel = [s, e, c]
            else: kel[1] = e; kel[2] += c
        else:
            if kel: kelimeler.append(tuple(kel)); kel = None
    if kel: kelimeler.append(tuple(kel))
    return harfler, kelimeler


def main():
    os.makedirs(ISL, exist_ok=True)
    yerlesim, js_veri, srt = [], [], []
    print(f"{'ID':4} {'KİM':7} {'başla':>7} {'bitiş':>7}  sahne-sonu")
    for rid, kim, t0, ortam, metin in REPLIKLER:
        x = oku(os.path.join(ELEVEN, rid + ".mp3"))
        al = json.load(open(os.path.join(ELEVEN, rid + ".json")))
        e = np.abs(x) > 0.004
        ilk = int(np.argmax(e)); son = len(x) - int(np.argmax(e[::-1]))
        bas = max(0, ilk - int(0.06 * SR))
        x = x[bas:min(len(x), son + int(0.08 * SR))]
        x[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
        x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
        harfler, kelimeler = hizalama_kelimeleri(al, bas / SR)
        # dudak senkronu (kuru sesten)
        hop = SR // FPS
        nkare = int(math.ceil(len(x) / hop))
        rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(nkare)])
        ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
        acik = np.clip((rms / ref) ** 0.7 * 1.05, 0, 1)
        acik = np.convolve(acik, [0.2, 0.6, 0.2], "same")
        sekil = []
        for i in range(nkare):
            tt = (i + 0.5) / FPS; s = "X"
            for a, b, c in harfler:
                if a - 0.02 <= tt < b + 0.02: s = harf_viseme(c); break
            sekil.append(s)
        for i in range(nkare):
            if sekil[i] == "M": acik[i] *= 0.1
            if sekil[i] == "X": acik[i] *= 0.45
        islenmis = ortam_isle(x, ortam)
        tepe = np.max(np.abs(islenmis))
        if tepe > 0.97: islenmis *= 0.97 / tepe
        dosya = f"{rid}_{kim}.wav"
        sf.write(os.path.join(ISL, dosya), islenmis.astype(np.float32), SR, subtype="PCM_24")
        k0 = kelimeler[0][0] if kelimeler else 0.06
        k1 = kelimeler[-1][1] if kelimeler else len(x) / SR
        sahne_sonu = next(s for s in SAHNE_BITIS if s > t0)
        uyari = "  <-- TAŞIYOR!" if t0 + k1 > sahne_sonu - 0.05 else ""
        print(f"{rid:4} {kim:7} {t0 + k0:7.2f} {t0 + k1:7.2f}  {sahne_sonu}{uyari}")
        yerlesim.append(dict(id=rid, kim=kim, dosya=dosya, t=t0, ortam=ortam))
        js_veri.append(dict(id=rid, kim=kim, t=round(t0, 3), bas=round(t0 + k0, 3), son=round(t0 + k1, 3), metin=metin,
                            agiz="".join(sekil), acik=[int(round(v * 99)) for v in acik],
                            kelime=[[round(t0 + a, 3), round(t0 + b, 3), w] for a, b, w in kelimeler]))
        srt.append([t0 + k0 - 0.05, t0 + k1 + 0.45, metin])

    json.dump(yerlesim, open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(KOK, "animasyon", "veri", "diyalog.js"), "w", encoding="utf-8") as f:
        f.write("// 1_diyalog_uret.py tarafından üretildi — elle düzenleme.\n// acik: kare başına ağız açıklığı (0-99, 30 fps); agiz: kare başına ağız şekli.\n")
        f.write("window.DIYALOG = " + json.dumps(js_veri, ensure_ascii=False) + ";\n")
    for i in range(len(srt) - 1):
        if srt[i][1] > srt[i + 1][0] - 0.04: srt[i][1] = srt[i + 1][0] - 0.04
    def zf(s):
        ms = int(round(s * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
    with open(os.path.join(KOK, "altyazi", "milyonluk_soru_bolum_01.srt"), "w", encoding="utf-8") as f:
        for i, (a, b, m) in enumerate(srt, 1):
            f.write(f"{i}\n{zf(a)} --> {zf(b)}\n{m}\n\n")
    print("Tamam: diyalog.js, srt, wav dosyaları yazıldı.")


if __name__ == "__main__":
    main()
