// KAPICI DAİRESİ 1. Bölüm — tüm çekimler
const fs = require('fs');
const path = require('path');
const S = {};
for (const f of ['s1_tasinma', 's2_ilkgece', 's3_sabah', 's4_kiraci', 's5_bodrum']) {
  if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(S, require('./' + f));
}
module.exports = S;
