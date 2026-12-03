// KIŞ GELİNCE 2. Bölüm — tüm çekimler
const fs = require('fs');
const path = require('path');
const S = {};
for (const f of ['s1_sinif', 's3_koy', 's4_nine', 's5_gece']) {
  if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(S, require('./' + f));
}
module.exports = S;
