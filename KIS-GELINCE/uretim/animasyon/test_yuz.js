const C = require('./cekirdek'); const Kr = require('./karakter'); const fs = require('fs');
const c = C.createCanvas(2400, 1300), x = c.getContext('2d'); x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 2400, 1300);
const yuzler = [['ELIF', {ifade:{gulus:0.6}, agiz:0.5}], ['ELIF', {ifade:{korku:1, kas:-0.8}, agiz:0.3}], ['ELIF', {ifade:{kas:-0.5}, bakis:[-0.7,0], don:-0.4}], ['BARAN', {ifade:{kas:-0.6}, bakis:[0.8,-0.3]}],
 ['BARAN', {ifade:{kizgin:1, kas:1}, agiz:0.6, don:0.5}], ['BARAN', {ifade:{yas:1, kas:-1}}], ['MUHTAR', {ifade:{kas:0.4}, bakis:[0.7,-0.2]}], ['NINE', {ifade:{kas:0.5}, agiz:0.4}], ['ZEHRA', {ifade:{gulus:0.3}, agiz:0.3}], ['SOFOR', {bakis:[0.8,0]}], ['DILAN', {ifade:{gulus:0.8, kasKalk:0.6}, agiz:0.7}], ['BARAN', {goz:0.1}]];
yuzler.forEach(([ad, o], i) => { const cc = Kr.K[ad].tip==='cocuk'; const s = cc ? 1.0 : 0.95; const col=i%6,row=Math.floor(i/6);
  Kr.ciz(x, ad, { x: 200 + col * 400, y: 330+row*640 + (cc?594:880)*s, s, t: 1, ...o }); });
fs.writeFileSync('/tmp/claude-0/-home-user-KAYIP-KARDE-M-/a43f13f4-1f31-5b9d-a8d5-4abdc37be758/scratchpad/yuz_test.png', c.toBuffer('image/png')); console.log('ok');
