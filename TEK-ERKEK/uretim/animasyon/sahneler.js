// TEK ERKEK — çekim adı → çizim fonksiyonu
const A = require('./sahne1');
let B = {}; try { B = require('./sahne2'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
const bos = (ctx) => { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = new Proxy({}, { get: (_, ad) => B[ad] || A[ad] || bos });
