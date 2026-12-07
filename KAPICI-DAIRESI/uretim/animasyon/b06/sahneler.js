// KAPICI DAİRESİ 2. Sezon 1. Bölüm — tüm çekimler
const fs = require('fs');
const path = require('path');
const S = {};
for (const f of ['s1_acilis', 's2_kurallar', 's3_gece', 's4_neriman', 's5_altinci']) {
  if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(S, require('./' + f));
}
for (let i = 1; i <= 54; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
