// Başlatma dosyası. node:sqlite modülünün "deneysel" uyarısı ekranı kirletmesin diye filtrelenir.
process.removeAllListeners('warning');
process.on('warning', (w) => {
  if (w.name === 'ExperimentalWarning' && /sqlite/i.test(w.message)) return;
  console.warn(`${w.name}: ${w.message}`);
});

const { start } = await import('./main.js');
await start();
