// Telefon kamerasıyla barkod okuma. Tarayıcı destekliyorsa yerleşik BarcodeDetector,
// desteklemiyorsa (ör. iPhone) ZXing kütüphanesi kullanılır.
import { Flashlight, Keyboard, ScanLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button, Modal, Notice } from './ui';

const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'qr_code', 'data_matrix'];

declare global {
  interface Window {
    BarcodeDetector?: {
      new (opts?: { formats: string[] }): { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };
      getSupportedFormats?: () => Promise<string[]>;
    };
  }
}

function beep() {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 1320;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.09);
    o.onended = () => void ctx.close();
  } catch {
    /* ses desteklenmiyor */
  }
  navigator.vibrate?.(60);
}

export function ScannerModal({ onDetected, onClose, title = 'Barkod okut' }: { onDetected: (code: string) => void; onClose: () => void; title?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [torch, setTorch] = useState<{ on: boolean; track: MediaStreamTrack } | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    const finish = (code: string) => {
      if (doneRef.current || !code) return;
      doneRef.current = true;
      beep();
      stop();
      onDetected(code.trim());
    };

    async function start() {
      if (!window.isSecureContext) {
        setError('guvensiz');
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Bu tarayıcı kamerayı desteklemiyor.');
        return;
      }
      const video = videoRef.current!;
      try {
        const Detector = window.BarcodeDetector;
        let formats: string[] = [];
        if (Detector?.getSupportedFormats) formats = (await Detector.getSupportedFormats()).filter((f) => FORMATS.includes(f));
        if (Detector && formats.length) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          video.srcObject = stream;
          await video.play();
          const track = stream.getVideoTracks()[0];
          const caps = (track.getCapabilities?.() ?? {}) as { torch?: boolean };
          if (caps.torch) setTorch({ on: false, track });
          const detector = new Detector({ formats });
          let timer = 0;
          const loop = async () => {
            if (doneRef.current || cancelled) return;
            try {
              if (video.readyState >= 2) {
                const found = await detector.detect(video);
                if (found[0]?.rawValue) return finish(found[0].rawValue);
              }
            } catch {
              /* bir sonraki karede tekrar dene */
            }
            timer = window.setTimeout(loop, 120);
          };
          void loop();
          stop = () => {
            window.clearTimeout(timer);
            stream.getTracks().forEach((t) => t.stop());
          };
        } else {
          const { BrowserMultiFormatReader } = await import('@zxing/browser');
          const reader = new BrowserMultiFormatReader();
          const controls = await reader.decodeFromConstraints({ video: { facingMode: 'environment' }, audio: false }, video, (result) => {
            if (result) finish(result.getText());
          });
          if (cancelled) controls.stop();
          stop = () => controls.stop();
        }
      } catch (e) {
        const name = (e as { name?: string }).name;
        setError(
          name === 'NotAllowedError'
            ? 'Kamera izni verilmedi. Tarayıcı ayarlarından bu siteye kamera izni verin.'
            : name === 'NotFoundError'
              ? 'Kamera bulunamadı.'
              : `Kamera açılamadı: ${(e as Error).message}`,
        );
      }
    }
    void start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [onDetected]);

  const toggleTorch = async () => {
    if (!torch) return;
    try {
      await torch.track.applyConstraints({ advanced: [{ torch: !torch.on } as MediaTrackConstraintSet] });
      setTorch({ ...torch, on: !torch.on });
    } catch {
      /* desteklenmiyor */
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      {error === 'guvensiz' ? (
        <Notice tone="uyari" title="Kamera için güvenli bağlantı gerekiyor">
          Telefonda kamera ile barkod okumak için uygulamayı <b>https://</b> adresinden açın. Adres ve kurulum adımları{' '}
          <Link to="/cihaz" onClick={onClose}>
            Cihaz Bağlantısı
          </Link>{' '}
          sayfasında. Barkodu aşağıya elle de yazabilirsiniz.
        </Notice>
      ) : error ? (
        <Notice tone="hata">{error}</Notice>
      ) : (
        <div className="scanner">
          <video ref={videoRef} playsInline muted />
          <div className="scanner-frame" aria-hidden="true">
            <ScanLine size={48} />
          </div>
          {torch && (
            <button className={`scanner-torch ${torch.on ? 'on' : ''}`} onClick={toggleTorch} aria-label="Fener">
              <Flashlight size={20} />
            </button>
          )}
        </div>
      )}
      <form
        className="scanner-manual"
        onSubmit={(e) => {
          e.preventDefault();
          if (manual.trim()) {
            doneRef.current = true;
            onDetected(manual.trim());
          }
        }}
      >
        <Keyboard size={18} className="muted" />
        <input className="input" inputMode="numeric" placeholder="veya barkodu / kodu yazın" value={manual} onChange={(e) => setManual(e.target.value)} />
        <Button type="submit" variant="primary">
          Tamam
        </Button>
      </form>
    </Modal>
  );
}
