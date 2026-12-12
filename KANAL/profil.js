// Çizgici Hala profil resmi: node KANAL/profil.js  ->  KANAL/profil.png, KANAL/profil_yazili.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FD = path.join(__dirname, '..', 'BULASIK', 'motor', 'node_modules', '@fontsource', 'nunito', 'files');
const b64 = (p) => fs.readFileSync(p).toString('base64');
const font = (e) => `@font-face{font-family:Nunito;font-weight:900;src:url(data:font/woff2;base64,${b64(path.join(FD, `nunito-${e}-900-normal.woff2`))}) format('woff2');unicode-range:${e === 'latin' ? 'U+0000-00FF,U+2000-206F' : 'U+0100-024F'};}`;

const C = '#2b1d16', TEN = '#f6c9a3', SAC = '#6b3322', HIRKA = '#2a9a8a', KIRMIZI = '#e2453c';
const W = 1080, M = 540;

function yildiz(x, y, r, renk = '#fff6e0', lw = 6) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
  }
  return `<path d="${d}Z" fill="${renk}" stroke="${C}" stroke-width="${lw}" stroke-linejoin="round"/>`;
}
function parilti(x, y, r) {
  const k = r * 0.22;
  return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z" fill="#fffbe8" stroke="${C}" stroke-width="5" stroke-linejoin="round"/>`;
}
function kalp(x, y, s, renk) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 22 C-34 -2 -30 -30 -12 -30 C-4 -30 0 -22 0 -16 C0 -22 4 -30 12 -30 C30 -30 34 -2 0 22Z" fill="${renk}" stroke="${C}" stroke-width="${6 / s}" stroke-linejoin="round"/>`;
}

function svg(yazili) {
  // arka plan ışınları
  let isin = '';
  for (let i = 0; i < 18; i += 2) {
    const a1 = (i / 18) * Math.PI * 2, a2 = ((i + 1) / 18) * Math.PI * 2;
    isin += `<path d="M${M} 500 L${M + Math.cos(a1) * 900} ${500 + Math.sin(a1) * 900} L${M + Math.cos(a2) * 900} ${500 + Math.sin(a2) * 900}Z" fill="#ffffff" opacity="0.13"/>`;
  }
  // kalem: yumruğun içinden yukarı sağa
  const kalem = `
  <g transform="translate(832 650) rotate(-68)">
    <path d="M-40 -24 L200 -24 L200 24 L-40 24Z" fill="#ffcf2e" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M-40 -8 L200 -8 L200 8 L-40 8Z" fill="#ffe27a"/>
    <path d="M-40 10 L200 10 L200 22 L-40 22Z" fill="#f0a91e"/>
    <path d="M-40 -24 L200 -24 L200 24 L-40 24Z" fill="none" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M200 -24 L262 0 L200 24Z" fill="#f3d2a2" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M240 -8 L264 0 L240 8Z" fill="${C}" stroke="${C}" stroke-width="6" stroke-linejoin="round"/>
  </g>`;
  const yazi = yazili ? `
  <path id="yay" d="M${M + Math.cos(Math.PI * 0.80) * 452} ${M + Math.sin(Math.PI * 0.80) * 452} A452 452 0 0 0 ${M + Math.cos(Math.PI * 0.20) * 452} ${M + Math.sin(Math.PI * 0.20) * 452}" fill="none"/>
  <use href="#yay" stroke="${C}" stroke-width="122" stroke-linecap="round"/>
  <use href="#yay" stroke="#3a2a20" stroke-width="104" stroke-linecap="round"/>
  <text font-family="Nunito" font-weight="900" font-size="76" letter-spacing="5" fill="#ffd23a" stroke="${C}" stroke-width="10" paint-order="stroke" text-anchor="middle" dy="27">
    <textPath href="#yay" startOffset="50%">ÇİZGİCİ HALA</textPath>
  </text>` : '';

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="44%" r="72%">
      <stop offset="0" stop-color="#ffe6a8"/><stop offset="0.55" stop-color="#ffb24c"/><stop offset="1" stop-color="#ee8428"/>
    </radialGradient>
    <pattern id="puan" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
      <rect width="34" height="34" fill="${KIRMIZI}"/><circle cx="17" cy="17" r="6" fill="#fff4e8"/>
    </pattern>
    <pattern id="puan2" width="30" height="30" patternUnits="userSpaceOnUse">
      <rect width="30" height="30" fill="#f6c445"/><circle cx="15" cy="15" r="4.5" fill="#fff3c6"/>
    </pattern>
    <clipPath id="agiz"><path d="M462 612 Q540 700 618 612 Q540 632 462 612Z"/></clipPath>
    <clipPath id="bas"><ellipse cx="540" cy="500" rx="200" ry="215"/></clipPath>
  </defs>

  <rect width="${W}" height="${W}" fill="url(#bg)"/>
  ${isin}

  <!-- arka plan süsleri -->
  ${yildiz(190, 330, 34)} ${yildiz(150, 590, 22)} ${parilti(265, 205, 26)}
  <path d="M188 760 c30 -40 70 -10 50 16 c-18 24 -52 0 -30 -26 c26 -30 82 -14 84 22" fill="none" stroke="#fff6e0" stroke-width="9" stroke-linecap="round"/>

  <!-- gövde / hırka -->
  <path d="M190 1100 C200 905 290 831 432 811 L540 870 L648 811 C790 831 880 905 890 1100Z" fill="${HIRKA}" stroke="${C}" stroke-width="12" stroke-linejoin="round"/>
  <path d="M250 1100 C262 955 300 895 350 865" fill="none" stroke="#1f7a6d" stroke-width="10" stroke-linecap="round"/>
  <path d="M448 807 L540 955 L632 807Z" fill="url(#puan2)" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
  <path d="M474 690 L474 823 Q540 863 606 823 L606 690Z" fill="${TEN}" stroke="${C}" stroke-width="11" stroke-linejoin="round"/>
  <path d="M476 720 Q540 772 604 720 L604 700 L476 700Z" fill="#e2a982"/>
  <path d="M432 811 L540 965 M648 811 L540 965" fill="none" stroke="${C}" stroke-width="12" stroke-linecap="round"/>
  <circle cx="540" cy="1005" r="12" fill="#f6c445" stroke="${C}" stroke-width="7"/>

  <!-- saç arkası + topuz -->
  <circle cx="540" cy="240" r="84" fill="${SAC}" stroke="${C}" stroke-width="12"/>
  <path d="M496 236 C510 190 580 190 586 236 C590 272 540 280 528 252" fill="none" stroke="#4e2316" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="540" cy="455" rx="228" ry="215" fill="${SAC}" stroke="${C}" stroke-width="12"/>

  <!-- kulaklar + küpeler -->
  <ellipse cx="344" cy="525" rx="30" ry="42" fill="${TEN}" stroke="${C}" stroke-width="10"/>
  <ellipse cx="736" cy="525" rx="30" ry="42" fill="${TEN}" stroke="${C}" stroke-width="10"/>

  <!-- baş -->
  <ellipse cx="540" cy="500" rx="200" ry="215" fill="${TEN}"/>
  <g clip-path="url(#bas)"><ellipse cx="610" cy="560" rx="210" ry="230" fill="none" stroke="#eab28c" stroke-width="40" opacity="0.7"/></g>
  <ellipse cx="540" cy="500" rx="200" ry="215" fill="none" stroke="${C}" stroke-width="12"/>

  <circle cx="340" cy="590" r="22" fill="none" stroke="${C}" stroke-width="17"/>
  <circle cx="340" cy="590" r="22" fill="none" stroke="#f2b632" stroke-width="8"/>
  <circle cx="740" cy="590" r="22" fill="none" stroke="${C}" stroke-width="17"/>
  <circle cx="740" cy="590" r="22" fill="none" stroke="#f2b632" stroke-width="8"/>

  <!-- perçem -->
  <path d="M332 478 C312 330 420 262 540 262 C672 262 770 330 748 478 C728 410 696 378 646 366 C604 400 512 410 446 384 C404 396 358 426 332 478Z" fill="${SAC}" stroke="${C}" stroke-width="12" stroke-linejoin="round"/>
  <path d="M470 300 C520 290 590 300 630 330" fill="none" stroke="#8a4a32" stroke-width="10" stroke-linecap="round"/>

  <!-- puantiyeli bandana + fiyonk -->
  <path d="M352 372 C396 268 684 268 728 372 L710 400 C664 312 416 312 370 400Z" fill="url(#puan)" stroke="${C}" stroke-width="11" stroke-linejoin="round"/>
  <path d="M686 318 L620 262 L630 340Z" fill="url(#puan)" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
  <path d="M686 318 L760 270 L748 352Z" fill="url(#puan)" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
  <circle cx="688" cy="318" r="20" fill="${KIRMIZI}" stroke="${C}" stroke-width="10"/>

  <!-- kaşlar -->
  <path d="M408 424 Q455 396 502 420" fill="none" stroke="${C}" stroke-width="13" stroke-linecap="round"/>
  <path d="M580 418 Q627 392 674 420" fill="none" stroke="${C}" stroke-width="13" stroke-linecap="round"/>

  <!-- gözler: biri açık, biri göz kırpıyor -->
  <ellipse cx="456" cy="508" rx="31" ry="37" fill="#ffffff" stroke="${C}" stroke-width="8"/>
  <circle cx="461" cy="514" r="21" fill="${C}"/>
  <circle cx="470" cy="503" r="8" fill="#ffffff"/><circle cx="453" cy="524" r="4" fill="#ffffff"/>
  <path d="M428 478 L414 466 M440 472 L432 457" stroke="${C}" stroke-width="7" stroke-linecap="round"/>
  <path d="M592 514 Q625 486 658 514" fill="none" stroke="${C}" stroke-width="11" stroke-linecap="round"/>
  <path d="M656 508 L672 500 M650 498 L662 486" stroke="${C}" stroke-width="7" stroke-linecap="round"/>

  <!-- gözlük -->
  <g fill="none" stroke-linecap="round">
    <circle cx="456" cy="506" r="64" fill="#ffffff" fill-opacity="0.18" stroke="${C}" stroke-width="20"/>
    <circle cx="624" cy="506" r="64" fill="#ffffff" fill-opacity="0.18" stroke="${C}" stroke-width="20"/>
    <circle cx="456" cy="506" r="64" stroke="#c0392b" stroke-width="10"/>
    <circle cx="624" cy="506" r="64" stroke="#c0392b" stroke-width="10"/>
    <path d="M520 500 Q540 486 560 500" stroke="${C}" stroke-width="18"/>
    <path d="M520 500 Q540 486 560 500" stroke="#c0392b" stroke-width="8"/>
    <path d="M392 496 L352 488 M688 496 L728 488" stroke="${C}" stroke-width="12"/>
    <path d="M418 470 Q432 456 450 452" stroke="#ffffff" stroke-width="8" opacity="0.85"/>
    <path d="M586 470 Q600 456 618 452" stroke="#ffffff" stroke-width="8" opacity="0.85"/>
  </g>

  <!-- yanaklar, burun, ben -->
  <ellipse cx="410" cy="600" rx="42" ry="25" fill="#f27f7f" opacity="0.55"/>
  <ellipse cx="672" cy="600" rx="42" ry="25" fill="#f27f7f" opacity="0.55"/>
  <path d="M542 540 Q526 584 550 592" fill="none" stroke="${C}" stroke-width="9" stroke-linecap="round"/>
  <circle cx="612" cy="650" r="6" fill="${C}"/>

  <!-- ağız: kocaman gülüş -->
  <path d="M462 612 Q540 700 618 612 Q540 632 462 612Z" fill="#7a1f22"/>
  <g clip-path="url(#agiz)">
    <path d="M450 600 Q540 628 630 600 L630 638 Q540 650 450 638Z" fill="#ffffff"/>
    <ellipse cx="545" cy="676" rx="40" ry="22" fill="#f07c86"/>
  </g>
  <path d="M462 612 Q540 700 618 612 Q540 632 462 612Z" fill="none" stroke="${C}" stroke-width="10" stroke-linejoin="round"/>
  <path d="M454 606 Q462 614 470 604 M610 604 Q618 614 626 606" fill="none" stroke="${C}" stroke-width="8" stroke-linecap="round"/>

  <!-- kalkmış kol + kalem -->
  <path d="M735 880 C760 820 790 760 800 706 L866 706 C886 790 902 880 884 1000Z" fill="${HIRKA}" stroke="${C}" stroke-width="12" stroke-linejoin="round"/>
  <rect x="790" y="690" width="86" height="30" rx="12" fill="#1f7a6d" stroke="${C}" stroke-width="10"/>
  ${kalem}
  <ellipse cx="832" cy="652" rx="48" ry="50" fill="${TEN}" stroke="${C}" stroke-width="11"/>
  <path d="M790 630 Q808 640 828 634 M788 658 Q808 668 830 660 M794 684 Q812 692 830 684" fill="none" stroke="${C}" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="852" cy="618" rx="26" ry="16" transform="rotate(-30 852 618)" fill="${TEN}" stroke="${C}" stroke-width="9"/>

  <!-- kalemin çizdiği kalp -->
  <path d="M925 398 C960 370 950 340 920 338" fill="none" stroke="${C}" stroke-width="7" stroke-dasharray="4 14" stroke-linecap="round"/>
  ${kalp(898, 300, 1.25, KIRMIZI)}
  ${parilti(985, 430, 24)} ${parilti(815, 232, 20)}

  ${yazi}
</svg>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: W }, deviceScaleFactor: 1 });
  for (const [ad, yazili] of [['profil.png', false], ['profil_yazili.png', true]]) {
    await p.setContent(`<!doctype html><html><head><style>${font('latin')}${font('latin-ext')}html,body{margin:0;background:#000}</style></head><body>${svg(yazili)}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(__dirname, ad), clip: { x: 0, y: 0, width: W, height: W } });
  }
  // önizleme: daire kırpılmış, küçük boyutlar
  const imgs = ['profil.png', 'profil_yazili.png'].map((f) => 'data:image/png;base64,' + b64(path.join(__dirname, f)));
  await p.setViewportSize({ width: 1100, height: 560 });
  await p.setContent(`<html><body style="margin:0;background:#f2f2f2;display:flex;gap:40px;padding:30px;align-items:center;font-family:sans-serif">
    ${imgs.map((s) => `<div style="display:flex;gap:24px;align-items:center"><img src="${s}" style="width:420px;border-radius:50%"><img src="${s}" style="width:98px;border-radius:50%"><img src="${s}" style="width:40px;border-radius:50%"></div>`).join('')}
  </body></html>`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: process.argv[2] || path.join(__dirname, 'onizleme.png') });
  await b.close();
})();
