# Kapıcı Dairesi — üretim hattı

Dikey (1080×1920, 30 fps) 2D animasyon dizisi. Kış Gelince ile aynı yapı:
- **Açılış:** soğuk açılış, ilk replik videonun 0,1. saniyesinde başlar.
- **Çekimler:** ~3 sn'lik çekimler.
- **Altyazı:** düz (konuşma) / italik (iç ses).
- **Geçişler:** beyaz flaş ve siyaha geçiş.
- **Bitiş:** mum boya "YAKINDA" kartı.

Dizi adı, mavi emaye kapı levhası biçiminde bir filigrandır (`KAPICI DAİRESİ`). 18 saniyede bir sol üst ile sağ üst arasında yer değiştirir: önce titreyerek söner, sonra öbür tarafta floresan gibi yanar.

## 1. Bölüm — "Çöpünü Unutma"

Senaryo: `../senaryo/Bolum-01-Copunu-Unutma.md`

| Adım | Komut | Çıktı |
|---|---|---|
| 1. Seslendirme (ElevenLabs TTS + STT doğrulama) | `python3 araclar/1_seslendir.py` | `bolum01/ses/diyalog/Lxx.wav`, `bolum01/veri/seslendirme.json` |
| 2. Efekt + müzik (ElevenLabs) | `python3 araclar/2_efekt_muzik.py` | `ses/efekt/`, `ses/muzik/` (bölümler arasında ortak) |
| 3. Zaman çizelgesi | `python3 araclar/3_zaman.py` | `bolum01/veri/zaman.json` |
| 4. Ses miksajı (−14 LUFS, ≤ −1 dBTP) | `python3 araclar/4_mix.py` | `bolum01/cikti/ses_mix.wav` |
| 5. Görüntü (paralel parçalar) | `bash araclar/5_render.sh` (`P=8` ile parça sayısı) | `bolum01/cikti/video_sessiz.mp4` |
| 6. Birleştirme | `bash araclar/6_birlestir.sh` | `bolum01/cikti/KAPICI-DAIRESI_Bolum-01.mp4` |

Hat, `BOLUM` ortam değişkeniyle çalışır (verilmezse `01`).

ElevenLabs anahtarı ortamın ağ vekili tarafından eklenir; dosyalarda anahtar yoktur.

### Sesler

| Karakter | ElevenLabs sesi | Not |
|---|---|---|
| Defne | Gözde Arıkan | |
| Rıza | Recep Sağlık | İç sesleri `ruh` işlemiyle (yankılı, kalın) karışır |
| Emine | Sultan (tiyatro) | |
| Necdet | Mehmet Derindağ | |
| Arda | Betül Tuna | |

### Plan ve kurallar

`bolum01/plan.py` şunları tanımlar:
- Çekim süreleri ve geçiş türü.
- Replik ofsetleri.
- Efekt, ortam ve müzik yerleşimi.
- `SON_TIK`: 54. çekimde ışığın son kez söndüğü an. Görüntü (`b01/s5_bodrum.js`) aynı formülü kullanır.

## 2. Bölüm — "Kazan Dairesi"

Senaryo: `../senaryo/Bolum-02-Kazan-Dairesi.md`

Aynı hat, `BOLUM=02` ile çalışır:

```bash
BOLUM=02 python3 araclar/1_seslendir.py      # 51 replik, aynı sesler
BOLUM=02 python3 araclar/3_zaman.py
BOLUM=02 python3 araclar/4_mix.py
BOLUM=02 bash araclar/5_render.sh
BOLUM=02 SINIR=10M bash araclar/6_birlestir.sh   # → bolum02/cikti/KAPICI-DAIRESI_Bolum-02.mp4 (gece kaydı greni için bit hızı tavanı)
```

- **Yeni efektler:** `sabah_kus`, `lavabo`, `kayit_bip`, `cizirti`, `kukreme`, `kosu`, `basinc`, `kapi_aralik`.
- **Yeni müzikler:** `k7_ninni` (Arda'nın müzik kutusu), `k8_defter`, `k9_kazan`.
- **Yeni miksaj işlemi:** `telefon` (dar bant, hafif bozulma). Gece kaydında Rıza'nın "Kayıt alınmaz kızım" repliği telefon mikrofonundan duyulur.
- **`bolum02/plan.py`:** `SON_TIK`, 54. çekimdeki son "tık"ın anıdır. Görüntü (`b02/s5_kazan.js`) aynı formülü kullanır.

## 3. Bölüm — "Satılık Daire"

Senaryo: `../senaryo/Bolum-03-Satilik-Daire.md`

```bash
BOLUM=03 python3 araclar/1_seslendir.py      # 52 replik, aynı sesler
BOLUM=03 python3 araclar/3_zaman.py
BOLUM=03 python3 araclar/4_mix.py
BOLUM=03 bash araclar/5_render.sh
BOLUM=03 SINIR=10M bash araclar/6_birlestir.sh   # → bolum03/cikti/KAPICI-DAIRESI_Bolum-03.mp4
```

- **Yeni efektler:** `kapi_vurma`, `telefon_zil`, `kilit`, `komur_kayma`, `demir_carpma`, `demir_vurma`, `fener`, `komurluk`.
- **Yeni müzik:** `k10_komurluk`.
- **`bolum03/plan.py`:** `SON_TIK`, 54. çekimde ekranın karardığı andır. Görüntü (`b03/s5_komurluk.js`) aynı formülü kullanır.

## 4. Bölüm — "Yeni Kapıcı"

Senaryo: `../senaryo/Bolum-04-Yeni-Kapici.md`

```bash
BOLUM=04 python3 araclar/replik_cikar.py ../senaryo/Bolum-04-Yeni-Kapici.md   # → bolum04/veri/replikler.json
BOLUM=04 python3 araclar/1_seslendir.py      # 54 replik, aynı sesler
BOLUM=04 python3 araclar/3_zaman.py
BOLUM=04 python3 araclar/4_mix.py
BOLUM=04 bash araclar/5_render.sh
BOLUM=04 SINIR=10M bash araclar/6_birlestir.sh   # → bolum04/cikti/KAPICI-DAIRESI_Bolum-04.mp4
```

- **Yeni efektler:** `ates_merdiven`, `sicak_kapi`.
- **Yeni müzik:** `k11_kapici`.
- **`araclar/replik_cikar.py`:** senaryo markdown tablolarını okuyup `replikler.json` üretir; sesleri 3. bölümden alır.
- **`bolum04/plan.py`:** `SON_TIK`, 54. çekimde ekranın karardığı andır (0,45 + L54 + 0,45). Görüntü (`b04/s5_yarisi.js`) aynı formülü kullanır.

## 5. Bölüm — "Son Torba" (sezon finali)

Senaryo: `../senaryo/Bolum-05-Son-Torba.md`

```bash
BOLUM=05 python3 araclar/replik_cikar.py ../senaryo/Bolum-05-Son-Torba.md   # 53 replik (44. çekim sessiz)
BOLUM=05 python3 araclar/1_seslendir.py
BOLUM=05 python3 araclar/3_zaman.py
BOLUM=05 python3 araclar/4_mix.py
BOLUM=05 bash araclar/5_render.sh
BOLUM=05 SINIR=10M bash araclar/6_birlestir.sh   # → bolum05/cikti/KAPICI-DAIRESI_Bolum-05.mp4
```

- **Yeni efektler:** `keceli`, `ates_sonme`, `ruh_isilti`, `bavul`.
- **Yeni müzik:** `k12_final` (45–54. çekimler ve bitiş kartı).
- **`bolum05/plan.py`:** bitiş kartı 5,5 sn; `SON_TIK` = 0,4 + L54 + 0,45. Görüntü (`b05/s5_soner.js`) aynı formülü kullanır.

## 2. Sezon, 1. Bölüm — "Altıncı Kat" (üretim kodu `BOLUM=06`)

Senaryo: `../senaryo/Sezon2-Bolum-01-Altinci-Kat.md`

```bash
BOLUM=06 python3 araclar/replik_cikar.py ../senaryo/Sezon2-Bolum-01-Altinci-Kat.md   # 53 replik (43. çekim sessiz)
BOLUM=06 python3 araclar/1_seslendir.py
BOLUM=06 python3 araclar/3_zaman.py
BOLUM=06 python3 araclar/4_mix.py
BOLUM=06 bash araclar/5_render.sh
BOLUM=06 SINIR=10M bash araclar/6_birlestir.sh   # → bolum06/cikti/KAPICI-DAIRESI_S2-Bolum-01.mp4
```

- **Yeni karakter:** Neriman Güvercin (yönetici, Daire 1). Ses: Zuhal (`Xen0soH4tcGo78ododZU`), `bolum06/plan.py` içinde `SESLER_EK` ile eklenir. Çizim: `karakter.js` → `NERIMAN` (topuz saç, ruj, inci kolye). Ayrıca `ARDA_PIJAMA`.
- **Yeni efektler:** `asansor`, `ding`, `asansor_kapi`, `asansor_kapan`, `alkis`, `floresan`, `surukleme`, `hat_kesilme`, `kilit_kucuk`.
- **Yeni müzik:** `k13_asansor` (açılış töreni), `k14_altinci` (altıncı kat).
- **`animasyon/b06/ortak6.js`:** asansör kapısı + kabin, düğme paneli (6 ve kilit), kat göstergesi, kat düzeni (`hol` / `kat4` / `kat6`), cephe kulesi, kurallar kâğıdı, telefon ekranı, anahtarlık.
- **`bolum06/plan.py`:** bitiş kartı 5,5 sn; `SON_TIK` = 0,7 + L54 + 0,4. Görüntü (`b06/s5_altinci.js`) aynı formülü kullanır.

## Animasyon (`animasyon/`)

- **`cekirdek.js`, `karakter.js`, `ortak.js`, `katman.js`, `render.js`:** motor, Kış Gelince'den uyarlandı.
  - Yeni karakterler: Defne, Rıza, Emine, Necdet, Arda.
  - Yeni saç stilleri ve gözlük.
  - Kalın bıyık ve önlük.
- **`mumboya.js`:** bitiş kartı için mum boya çizgi ve tarama.
- **`b01/ortak1.js`:** mekânlar ve nesneler.
  - Mekânlar: Güvercin Apt. cephesi, hol, sahanlık, kapı deliği (balık gözü), salon, mutfak, kapı içi, bodrum kapısı, kazan dairesi.
  - Nesneler: ekmek poşeti, torba, not, kürek, koli.
- **`b01/yardim.js`:** yerleşim, oturma, kol IK, telefon, fener, küçük nesneler.
- **Çekim dosyaları:**
  - `b01/s1_tasinma.js` (1–12)
  - `b01/s2_ilkgece.js` (13–21)
  - `b01/s3_sabah.js` (22–30)
  - `b01/s4_kiraci.js` (31–38)
  - `b01/s5_bodrum.js` (39–54)
  - `b01/bitis.js` (bitiş kartı)
- **`b02/ortak2.js`** (2. bölüm):
  - Mekânlar: yatak odası, banyo lavabosu.
  - Kömür karası eller, yatakta doğrulan karakter.
  - Arda'nın resim defteri (mum boya çizimler, sayfa çevirme).
  - Aidat defterindeki kapıcılar listesi, basınç saati.
  - `geceKaydi`: telefonun yeşil gece görüşü (gürültü, tarama çizgisi, REC, saat, bozulma).
- **2. bölüm çekim dosyaları:**
  - `b02/s1_sabah.js` (1–12)
  - `b02/s2_arda.js` (13–21)
  - `b02/s3_kurek.js` (22–30)
  - `b02/s4_kayit.js` (31–38)
  - `b02/s5_kazan.js` (39–54)
  - `b02/bitis.js` (bitiş kartı)
- **`b03/ortak3.js`** (3. bölüm):
  - Satılık ilanı, 4 numaralı kapı, Necdet'in holü ve anahtar panosu, demir kömürlük kapısı ve kilit deliği.
  - Kömürlük: numaralı terlikler, kömür yığını, kayan kapak.
  - `karanlikMaske` ve `fenerIsigi`: telefon feneriyle karanlık sahneler (mutlak koordinatlı radyal gradyan; `destination-out` dönüşümlü yolda hatalı sildiği için kullanılmaz).
  - Kurumlu karakter, karanlıkta parlayan gözler, Arda'nın 3. resmi, mum boya Emine ve anahtarlı Necdet.
- **`b01/ortak1.js` `kazanDairesi`:** `arka` (kömür yığınının arkasına çizim, ör. kömürlük kapısı) ve `komur` (yığın yeri ve boyu) seçenekleri. Eski bölümler değişmeden çalışır.
- **3. bölüm çekim dosyaları:**
  - `b03/s1_satilik.js` (1–12)
  - `b03/s2_resim.js` (13–21)
  - `b03/s3_anahtar.js` (22–30)
  - `b03/s4_kapi.js` (31–38)
  - `b03/s5_komurluk.js` (39–54)
  - `b03/bitis.js` (bitiş kartı)

- **Kadraj kuralı (4. bölümden itibaren): hiçbir karakter yarım görünmez.**
  - Her karakter her çekimde baştan ayağa kadrajdadır; kopuk el/kol çizilmez; yakın plan yalnızca nesnelerdir.
  - `kadraj.js` bunu denetler: her çekimi birkaç anda çizer, her kişinin tam boy kutusu ekran dışına taşıyorsa, belden yukarı çizildiyse ya da kopuk el çizildiyse bildirir.
  - `BOLUM=04 node kadraj.js 1-54 [--an 0.05,0.5,0.95]` → "Kadraj tamam" yazmalı.
- **`karakter.js`:** yeni kıyafetler `DEFNE_KAPICI` (hırka + gri kapıcı önlüğü), `NECDET_GECE` (bordo sabahlık), yeni karakter `SELIN`.
- **`b04/ortak4.js`** (4. ve 5. bölüm ortak):
  - "Yeni kapıcımız" ilanı ve hol panosu, 1 numaralı kapı (ateş/duman, satılık ilanı), kömürlük kapısının içi.
  - Kazan dairesi (taşan alev), merdivenden tırmanan ateş dalgası, kapı altından sızan ateş, numaralı torba sırası.
  - `kisi`: tam boy karakter (göz kırpma ve ağız otomatik); Rıza siluet/sırt; kürek, torba, defter, anahtarlık tutma; Arda'nın 4. resmi.
- **`b02/ortak2.js` `basincSaati`:** isteğe bağlı yeşil bölge (`{ yesil }`). **`b03/ortak3.js` `ilan`:** daire ve bilgi metni seçenekleri.
- **4. bölüm çekim dosyaları:** `b04/s1_dun.js` (1–12), `b04/s2_kurallar.js` (13–21), `b04/s3_ruya.js` (22–30), `b04/s4_gece.js` (31–38), `b04/s5_yarisi.js` (39–54), `b04/bitis.js`.
- **5. bölüm çekim dosyaları:** `b05/s1_ekmek.js` (1–12), `b05/s2_sir.js` (13–21), `b05/s3_defter.js` (22–30), `b05/s4_torba.js` (31–38), `b05/s5_soner.js` (39–54), `b05/bitis.js`.

Önizleme:

```bash
cd animasyon
BOLUM=01 node render.js --kontak 39-54 --an 0.6 --sutun 8 --cikti x.png
BOLUM=01 node render.js --kare 4500 --cikti kare.png
```
