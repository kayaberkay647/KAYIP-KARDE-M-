# -*- coding: utf-8 -*-
"""Zaman kodlu çekim senaryosu üretir: bolum-XX/SENARYO-VE-CEKIM-LISTESI.md
Kullanım: python3 senaryo_yaz.py 2   (önce: node 3_render.js 2 zaman)"""
import json, os, re, sys
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AD = {'ZEYNEP': 'Zeynep', 'NERMIN': 'Nermin', 'SELIN': 'Selin', 'FIGUR': 'Siluet', 'EMRE': 'Emre', 'HATICE': 'Hatice'}

ACIKLAMA = {
 2: {
  'ozet': "Düğün sabahı. Selin, kesik saçını beyaz duvakla gizleyen Zeynep'i hazırlıyor. Kaynananın diktirdiği gelinlik tuhaf derecede ağır; beline bir şey batıyor. Selin astarı söküyor: kırmızı iple dikilmiş üçgen bir muska, içinde Zeynep'in kesilen saçı. Kapı çalınınca muskayı komodinin çekmecesine saklıyorlar. Nermin içeri girip çantasını komodinin üstüne bırakıyor, sökük astarı fark ediyor ve kırmızı iplikli iğnesiyle kendisi dikiyor. Nermin çıkınca çekmece boş: muska yeniden gelinliğin içinde.",
  'cekim': {
   'S01': ('Ayna yakın plan → Selin\'e kayma · seri adı', 'Yansımada Zeynep (beyaz duvak, gümüş taç) ve duvağı düzelten Selin.', 'endişeli / neşeli'),
   'S02': ('İkili plan, konuşana kayma', 'Zeynep o geceyi hatırlıyor; Selin teselli ediyor.', 'hüzünlü / sıcak'),
   'S03': ('Gelinlikten yüze tilt', 'Gelinliğin ağırlığını fark eder.', 'tedirgin'),
   'S04': ('Yakın plan · ani yaklaşma + sarsıntı', 'Beline bir şey batar.', 'acı → korku'),
   'S05': ('İkili plan, Selin eğilir', 'Selin belindeki kabartıyı yoklar.', 'meraklı → endişeli'),
   'S06': ('Ara çekim · astar', 'Kırmızı dikişli üçgen kabartı; Selin\'in parmağı bastırır.', '—'),
   'S07': ('Selin yakın plan (aşağıdan)', 'Makas ister.', 'kararlı'),
   'S08': ('Ara çekim · makas', 'Dikişler kesilir, astar açılır, muskanın ucu görünür.', '—'),
   'S09': ('Zeynep yakın plan', '"Bu ne?"', 'korku'),
   'S10': ('Selin orta → yakın', 'Muskayı kaldırır.', 'korku'),
   'S11': ('Ara çekim · avuçta muska', 'Kırmızı iple dikilmiş üçgen.', '—'),
   'S12': ('Zeynep yakın plan', 'Açmasını ister.', 'titrek'),
   'S13': ('Ara çekim · muska açılır + sarsıntı', 'İçinde mürekkep karalamalar ve kıvrılmış saç (stinger).', '—'),
   'S14': ('Selin yakın plan', '"Senin saçın."', 'dehşet'),
   'S15': ('Zeynep yakın plan + sarsıntı', 'Ağlar.', 'ağlamaklı'),
   'S16': ('Genel plan · kapı vurulur', 'Kapının arkasından Nermin seslenir; ikisi kapıya döner.', 'dehşet'),
   'S17': ('İkili plan', 'Selin muskayı Zeynep\'e verir.', 'telaş'),
   'S18': ('Ara çekim · çekmece', 'Muska komodinin çekmecesine saklanır.', '—'),
   'S19': ('Kapıdan takip → yakın plan', 'Nermin girer, çantasını komodinin üstüne bırakır, Zeynep\'e döner.', 'tatlı → hayran'),
   'S20': ('Nermin yakın plan + sarsıntı', 'Gözü sökük astara kayar.', 'şüpheli'),
   'S21': ('İkili plan', 'Zeynep yalan söyler; Selin gözünü kaçırır.', 'gergin'),
   'S22': ('Nermin orta → yakın', 'Başörtüsünün iğnesinden kırmızı iplikli iğneyi çıkarır.', 'tatlı'),
   'S23': ('İkili plan · yaklaşma', 'Nermin eğilip astarı diker.', 'sinsi / dehşet'),
   'S24': ('Ara çekim · iğne', 'Kırmızı iplik satenden geçer.', '—'),
   'S25': ('Zeynep yakın plan', 'Kıpırdamadan bekler.', 'donmuş korku'),
   'S26': ('Kapıya takip', 'Nermin çantasını alır, kapıda konuşur ve çıkar.', 'neşeli / soğuk'),
   'S27': ('Yakın → ikili plan', 'Zeynep muskayı yakmaya karar verir.', 'kararlı'),
   'S28': ('Ara çekim · çekmece', 'Çekmece boş.', '—'),
   'S29': ('Selin yakın plan', '"Çekmece boş."', 'dehşet'),
   'S30': ('Zeynep orta plan + sarsıntı', '"Kendi ellerimle koydum!"', 'panik'),
   'S31': ('Selin yakın plan', 'Zeynep\'in beline işaret eder.', 'dehşet'),
   'S32': ('Ara çekim · bel + sarsıntı', 'Taze kırmızı dikiş ve içinde üçgen (stinger).', '—'),
   'S33': ('Gözlere büyük yakın plan', 'Muska geri gelmiştir.', 'dehşet'),
   'S34': ('Selin yakın plan', 'Herkese anlatmak ister.', 'kararlı'),
   'S35': ('Yavaş yaklaşma · karartma', 'Dışarıda konvoy kornaları; Zeynep çaresiz.', 'çaresiz'),
   'S36': ('Kapanış eskizi + 3. bölüm duyurusu', 'İğne, kırmızı iplik ve dikişli üçgen muska.', '—'),
  }},
 3: {
  'ozet': "Gelin alma günü. Annesi Hatice, kızının arkasından su dökeceğini ve sakın arkasına bakmamasını söyler. Selin vedalaşır; Nermin ve Emre gelir. Hatice kızını Nermin'e emanet eder: \"Gelinim artık benim kızım.\" Zeynep arabaya yürürken dökülen su kaldırımda kararır ve gelinliğin eteğine doğru sürünür. Nermin, bileğini tutup arkasına bakmasını engeller; Zeynep kararan suyu yan aynada görür. Arabada Emre her şeyi heyecana yorar; dikiz aynasındaki Nermin gülümser. Zeynep bileğinde çözülmeyen bir kırmızı ip fark eder. Akşam kaynananın eski ahşap evine varırlar: üst kattaki ışıklı pencerede bir siluet vardır. Zeynep eşiğe bastığında altında kara yazılı bir kâğıt görür. Nermin: \"Geri dönüş yok artık gelinim.\"",
  'cekim': {
   'S01': ('Vinçle iniş · seri adı', 'Apartman önü: komşular alkış tutar, Hatice elinde bakır tasla, yanında gelin Zeynep.', 'duygusal'),
   'S02': ('İkili plan, konuşana kayma', 'Anne-kız vedalaşır.', 'gözyaşı'),
   'S03': ('Hatice yakın plan', 'Su dökme geleneğini ve "arkana bakma"yı anlatır.', 'ciddi'),
   'S04': ('Zeynep yakın plan', 'Gülümser.', 'gözyaşı'),
   'S05': ('Selin orta plan', 'Vedalaşır.', 'endişeli'),
   'S06': ('Takip → yakın plan', 'Nermin ve Emre gelir.', 'tatlı'),
   'S07': ('Hatice yakın plan', 'Kızını emanet eder.', 'ciddi'),
   'S08': ('Nermin yakın plan · yaklaşma', '"Gelinim artık benim kızım." Gülümsemesi sinsileşir.', 'tatlı → sinsi'),
   'S09': ('Emre yakın plan (ilk görünüş)', 'Damatlıklı Emre, utangaç gülümser.', 'aşık'),
   'S10': ('Zeynep yakın plan', 'Utanır.', 'utangaç'),
   'S11': ('Yürüyüşü takip', 'Zeynep ve Emre arabaya yürür; alkış, korna.', 'heyecan'),
   'S12': ('Ara çekim · tas', 'Hatice suyu arkadan döker.', '—'),
   'S13': ('Ara çekim · kara su + sarsıntı', 'Su kararır, dallanarak gelinliğin eteğine sürünür (tıslama).', '—'),
   'S14': ('Hatice yakın plan + sarsıntı', '"Bu ne?!"', 'dehşet'),
   'S15': ('Arabanın yanında ikili plan', 'Zeynep dönmek üzereyken Nermin bileğini kavrar.', 'korku / soğuk'),
   'S16': ('Ara çekim · yan ayna + sarsıntı', 'Aynada kararan su ve kapıdaki anne (stinger).', '—'),
   'S17': ('Zeynep yakın plan', '"Su simsiyah olmuş."', 'dehşet'),
   'S18': ('Genel plan · karartma', 'Araba uzaklaşır; kaldırımda kara leke, donakalmış anne.', '—'),
   'S19': ('Araba içi, konuşana kayma', 'Emre fark eder; Zeynep anlatır.', 'endişe'),
   'S20': ('Konuşana kayma', 'Emre güler geçer; Zeynep kaynanasını sorar.', 'gergin / neşeli'),
   'S21': ('Emre yakın plan', 'Annesinin oda hazırladığını söyler.', 'neşeli'),
   'S22': ('Dikiz aynasına yaklaşma', 'Nermin aynadan konuşur.', 'sakin / sinsi'),
   'S23': ('Ara çekim · bilek', 'Bilekte düğümlü kırmızı ip.', '—'),
   'S24': ('Zeynep yakın plan', 'İpi sorgular.', 'korku'),
   'S25': ('Zeynep yakın plan', 'Düğümü çözmeye çalışır, çözülmez.', 'dehşet'),
   'S26': ('Dikiz aynası yakın', 'Nermin sessizce gülümser.', 'sinsi'),
   'S27': ('Vinçle iniş · "Aynı akşam"', 'Kaynananın iki katlı eski ahşap evi, kuru ağaç, kargalar.', '—'),
   'S28': ('İkili plan → Emre yakın', 'Emre evi tanıtır.', 'gururlu'),
   'S29': ('Üst kat penceresine yaklaşma + sarsıntı', 'Işıklı pencerede bir siluet.', '—'),
   'S30': ('Nermin yakın plan (kapıda)', 'Sağ ayakla girmesini söyler.', 'tatlı'),
   'S31': ('Ara çekim · eşik', 'Beyaz ayakkabı basar, tahta gıcırdar; çatlakta kara yazılı kâğıt.', '—'),
   'S32': ('Zeynep yakın plan', '"Eşiğin altında bir şey var."', 'korku'),
   'S33': ('İkili plan · yaklaşma · karartma', 'Nermin arkasından fısıldar; kapı kapanır (stinger).', 'sinsi / dehşet'),
   'S34': ('Kapanış eskizi + 4. bölüm duyurusu', 'Kara su dolu bakır tas, kırmızı iplik.', '—'),
  }},
}


def main():
    no = int(sys.argv[1]); B = f"bolum_{no:02d}"
    Z = json.load(open(os.path.join(KOK, 'ses', f'{B}_zaman.json')))
    J = json.load(open(os.path.join(KOK, 'bolumler', B, 'replikler.json')))
    R = {r['id']: r for r in J['replikler']}
    A = ACIKLAMA[no]
    fmt = lambda s: f"{int(s // 60)}:{s % 60:04.1f}"
    temiz = lambda m: re.sub(r'\[[^\]]*\]\s*', '', m)
    out = [f'# KAYNANAMIN MUSKASI — {no}. Bölüm: "{J["baslik"]}"\n',
           f"Süre: **{fmt(Z['sure'])}** · {len(Z['cekimler'])} çekim · 9:16 · Türkçe seslendirme (ElevenLabs Eleven v4)\n",
           f"**Özet:** {A['ozet']}\n",
           '**Kurallar:** Duyulan her replik ekranda konuşan karakterin ağzından çıkar (dudak senkronu + konuşurken baş hareketi). Kamera repliklere bağlı anahtar karelerle konuşana döner, yürüyeni takip eder, korku anlarında sarsılır.\n',
           '| Zaman | Çekim | Kamera / geçiş | Görüntü ve oyunculuk | Duygu | Replik |', '|---|---|---|---|---|---|']
    for c in Z['cekimler']:
        k, g, d = A['cekim'].get(c['id'], ('', '', ''))
        reps = sorted([(rid, z) for rid, z in Z['replikler'].items() if c['t0'] - 0.01 <= z['t'] < c['t1']], key=lambda x: x[1]['t'])
        satir = [f"**{AD[R[rid]['kim']]}{' (kapı arkası)' if R[rid].get('ortam') == 'kapi' else ''}:** {temiz(R[rid]['metin'])}" for rid, _ in reps]
        out.append(f"| {fmt(c['t0'])} | {c['id']} | {k} | {g} | {d} | {'<br>'.join(satir) or '—'} |")
    d = os.path.join(KOK, '..', f'bolum-{no:02d}'); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'SENARYO-VE-CEKIM-LISTESI.md'), 'w').write('\n'.join(out) + '\n')
    print('yazıldı', os.path.join(d, 'SENARYO-VE-CEKIM-LISTESI.md'))


if __name__ == '__main__':
    main()
