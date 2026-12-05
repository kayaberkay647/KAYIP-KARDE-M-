// KAPICI DAİRESİ 3. Bölüm — tüm çekimler
const fs = require('fs');
const path = require('path');
const S = {};
for (const f of ['s1_satilik', 's2_resim', 's3_anahtar', 's4_kapi', 's5_komurluk']) {
  if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(S, require('./' + f));
}
// henüz yazılmamış çekimler için yer tutucu
for (let i = 1; i <= 54; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
