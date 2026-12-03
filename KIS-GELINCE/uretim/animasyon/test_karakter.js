const C = require('./cekirdek'); const Kr = require('./karakter');
const fs = require('fs');
C.fontlar();
const c = C.createCanvas(2400, 1500), x = c.getContext('2d');
x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 2400, 1500);
const liste = [['ELIF', {}], ['BARAN', {kolR:'saril'}], ['ZEHRA', {kolL:'salla'}], ['DILAN', {}], ['NINE', {kolL:'fener'}], ['MUHTAR', {kolL:'bel', kolR:'bel'}], ['SOFOR', {}], ['KADIN', {}], ['ELIF_EV', {kolR:'kulak'}]];
liste.forEach(([ad, o], i) => Kr.ciz(x, ad, { x: 140 + i * 265, y: 1450, s: 0.68, t: 1, ...o }));
// yakın yüzler
const yuzler = [['ELIF', {ifade:{gulus:0.6}, agiz:0.5}], ['ELIF', {ifade:{korku:1, kas:-0.8}, agiz:0.3}], ['BARAN', {ifade:{kas:-0.6}, bakis:[0.8,-0.3]}], ['BARAN', {ifade:{kizgin:1, kas:1}, agiz:0.6}], ['MUHTAR', {ifade:{kas:0.4}}], ['NINE', {ifade:{kas:0.5}, agiz:0.4}], ['ZEHRA', {ifade:{gulus:0.3}}], ['BARAN', {ifade:{yas:1, kas:-1}}]];
yuzler.forEach(([ad, o], i) => { Kr.ciz(x, ad, { x: 150 + i * 290, y: 620 + (Kr.K[ad].tip==='cocuk'?420*0.0:0), s: ad==='BARAN'||ad==='ZEHRA'?1.0:0.85, sadeceBas: true, t: 1, ...o }); });
fs.writeFileSync('/tmp/claude-0/-home-user-KAYIP-KARDE-M-/a43f13f4-1f31-5b9d-a8d5-4abdc37be758/scratchpad/karakter_test.png', c.toBuffer('image/png'));
console.log('ok');
