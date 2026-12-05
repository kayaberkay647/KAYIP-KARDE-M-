// KAPICI DAİRESİ 2. Bölüm — tüm çekimler
const fs = require('fs');
const path = require('path');
const S = {};
for (const f of ['s1_sabah', 's2_arda', 's3_kurek', 's4_kayit', 's5_kazan']) {
  if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(S, require('./' + f));
}
// henüz yazılmamış çekimler için yer tutucu
for (let i = 1; i <= 54; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
