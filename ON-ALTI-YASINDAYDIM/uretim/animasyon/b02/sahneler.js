// 16 YAŞINDAYDIM 2. Bölüm — tüm çekimler
const fs = require('fs');
const path = require('path');
const S = {};
for (const f of ['s1_acilis', 's2_sabah', 's3_dere', 's4_berfin', 's5_gece', 's6_anahtar', 's7_oda']) {
  if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(S, require('./' + f));
}
for (let i = 1; i <= 42; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
