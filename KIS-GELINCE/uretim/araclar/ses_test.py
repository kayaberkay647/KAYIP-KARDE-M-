import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from el import tts, oku_pcm, perde, konusma_araligi, abonelik
ADAY = {
 "ELIF":  [("SMRHdMmNcA5RcHlk7xCP","Cansu"),("KAGDtM2gzDrjWlUp2KNe","Deniz"),("xsGHrtxT5AdDzYXTQT0d","GonulFiliz")],
 "BARAN": [("pDx8Z50wrzWlatwIixrm","Zuu"),("BMRQG4PIovkwKTk46STk","Ezgi"),("oPC5I9GKjMReiaM29gjY","GokceDeniz")],
 "NINE":  [("4njU8mjmt6v0pVedKacf","Saniye"),("gyxPK6bLXQAkBSCeAKvk","Sultan"),("uvU9jrgGLWNPeNA4NgNT","Irem")],
 "MUHTAR":[("ZsYcqahfiS2dy4J6XYC5","Ahmet"),("j9K9HnBcmgA6xNWqjlX0","Emin"),("j82ax9yhzfYwq9lDvRWL","Kadir")],
 "SOFOR": [("D1xRw7f8ZHedI7xJgfvz","Cem"),("mF7tIc9VLrznhGooGjaT","Seyfullah")],
 "ANNE":  [("xbDrc2x8CZgoKHbSCuRg","Nursel"),("Hvrobr8BhLPfiaSv2cHi","Gamze")],
}
METIN = {
 "ELIF": "[curious, quiet] Atandığım köy haritada bile yok. [short pause] [cheerful] Günaydın çocuklar!",
 "BARAN": "[quiet, calm] Işığı sayıyorum öğretmenim. Her gece biraz daha yaklaşıyor.",
 "NINE": "[stern, tired] Perdeyi kapat Baran. Dağa bakılmaz.",
 "MUHTAR": "[serious, slow] Yalnız bu köyün tek bir kuralı var. İlk kar yağdığı gece kapını kimseye açmayacaksın.",
 "SOFOR": "[uneasy] Yol açık da... kış yaklaşınca ben o köye girmem.",
 "ANNE": "[soft, gentle] Dilan... kızım, benim. Aç kapıyı.",
}
roller = sys.argv[1:] or list(ADAY)
sonuc = {}
for rol in roller:
  for vid, ad in ADAY[rol]:
    yol = f"ses/test/{rol}_{ad}.mp3"
    if not os.path.exists(yol):
      try: open(yol,"wb").write(tts(vid, METIN[rol]))
      except Exception as e: print(rol, ad, "HATA", str(e)[:200]); continue
    x = oku_pcm(yol); a,b = konusma_araligi(x)
    print(f"{rol:7s} {ad:11s} perde {perde(x):6.0f} Hz  konuşma {b-a:5.2f} sn")
print("kota:", abonelik())
