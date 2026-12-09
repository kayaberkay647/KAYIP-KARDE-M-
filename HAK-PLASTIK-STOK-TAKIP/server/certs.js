// Yerel ağda HTTPS için sertifikalar.
// Telefonlarda kamera ile barkod okuma ve çevrimdışı çalışma yalnızca güvenli (https) bağlantıda mümkündür.
// Uygulama kendi "yerel sertifika yetkilisini" (CA) bir kez oluşturur; her cihaza bu CA bir kez yüklenir.
// Sunucunun IP adresi değişirse sunucu sertifikası aynı CA ile otomatik yenilenir (cihazlara tekrar yükleme gerekmez).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import forge from 'node-forge';

export function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) out.push(a.address);
    }
  }
  // Özel ağ adreslerini (192.168.x, 10.x, 172.16-31.x) öne al
  const isPrivate = (ip) => /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
  return [...new Set(out)].sort((a, b) => Number(isPrivate(b)) - Number(isPrivate(a)));
}

function newKeyPair() {
  const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pem = privateKey.export({ type: 'pkcs1', format: 'pem' });
  const key = forge.pki.privateKeyFromPem(pem);
  return { privateKey: key, publicKey: forge.pki.setRsaPublicKey(key.n, key.e), pem };
}

const serial = () => `0${crypto.randomBytes(15).toString('hex')}`;

function createCa() {
  const keys = newKeyPair();
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = serial();
  cert.validity.notBefore = new Date(Date.now() - 86400_000);
  cert.validity.notAfter = new Date(Date.now() + 10 * 365 * 86400_000);
  const attrs = [
    { name: 'commonName', value: 'HAK Plastik Stok Takip Yerel Sertifika' },
    { name: 'organizationName', value: 'HAK PLASTIK' },
    { name: 'countryName', value: 'TR' },
  ];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.setExtensions([
    { name: 'basicConstraints', cA: true, critical: true },
    { name: 'keyUsage', keyCertSign: true, cRLSign: true, critical: true },
    { name: 'subjectKeyIdentifier' },
  ]);
  cert.sign(keys.privateKey, forge.md.sha256.create());
  return { certPem: forge.pki.certificateToPem(cert), keyPem: keys.pem };
}

function createLeaf(ca, hosts) {
  const caCert = forge.pki.certificateFromPem(ca.certPem);
  const caKey = forge.pki.privateKeyFromPem(ca.keyPem);
  const keys = newKeyPair();
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = serial();
  cert.validity.notBefore = new Date(Date.now() - 86400_000);
  // Apple cihazlar 825 günden uzun sertifikaları kabul etmez
  cert.validity.notAfter = new Date(Date.now() + 800 * 86400_000);
  cert.setSubject([{ name: 'commonName', value: hosts.ips[0] ?? hosts.dns[0] }, { name: 'organizationName', value: 'HAK PLASTIK' }]);
  cert.setIssuer(caCert.subject.attributes);
  cert.setExtensions([
    { name: 'basicConstraints', cA: false },
    { name: 'keyUsage', digitalSignature: true, keyEncipherment: true, critical: true },
    { name: 'extKeyUsage', serverAuth: true },
    {
      name: 'subjectAltName',
      altNames: [...hosts.dns.map((value) => ({ type: 2, value })), ...hosts.ips.map((ip) => ({ type: 7, ip }))],
    },
    { name: 'subjectKeyIdentifier' },
    { name: 'authorityKeyIdentifier', keyIdentifier: caCert.generateSubjectKeyIdentifier().getBytes() },
  ]);
  cert.sign(caKey, forge.md.sha256.create());
  return { certPem: forge.pki.certificateToPem(cert), keyPem: keys.pem, notAfter: cert.validity.notAfter.toISOString() };
}

/** Sertifikaları hazırlar; gerekiyorsa oluşturur/yeniler. */
export function ensureCertificates(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const caCrt = path.join(dir, 'yerel-ca.crt');
  const caKey = path.join(dir, 'yerel-ca.key');
  let ca;
  if (fs.existsSync(caCrt) && fs.existsSync(caKey)) {
    ca = { certPem: fs.readFileSync(caCrt, 'utf8'), keyPem: fs.readFileSync(caKey, 'utf8') };
  } else {
    ca = createCa();
    fs.writeFileSync(caCrt, ca.certPem);
    fs.writeFileSync(caKey, ca.keyPem, { mode: 0o600 });
  }

  const hostname = os.hostname().toLowerCase();
  const hosts = {
    dns: [...new Set(['localhost', hostname, `${hostname}.local`])],
    ips: [...lanAddresses(), '127.0.0.1'],
  };
  const metaFile = path.join(dir, 'sunucu.json');
  const leafCrt = path.join(dir, 'sunucu.crt');
  const leafKey = path.join(dir, 'sunucu.key');
  let meta = null;
  try {
    meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  } catch {
    /* ilk çalıştırma */
  }
  const sameHosts = meta && JSON.stringify(meta.hosts) === JSON.stringify(hosts);
  const fresh = meta && new Date(meta.notAfter).getTime() - Date.now() > 30 * 86400_000;
  if (!sameHosts || !fresh || !fs.existsSync(leafCrt) || !fs.existsSync(leafKey)) {
    const leaf = createLeaf(ca, hosts);
    fs.writeFileSync(leafCrt, leaf.certPem);
    fs.writeFileSync(leafKey, leaf.keyPem, { mode: 0o600 });
    fs.writeFileSync(metaFile, JSON.stringify({ hosts, notAfter: leaf.notAfter }, null, 2));
  }
  const caDer = Buffer.from(forge.asn1.toDer(forge.pki.certificateToAsn1(forge.pki.certificateFromPem(ca.certPem))).getBytes(), 'binary');
  return {
    key: fs.readFileSync(leafKey, 'utf8'),
    cert: fs.readFileSync(leafCrt, 'utf8'),
    caPem: ca.certPem,
    caDer,
    hosts,
  };
}
