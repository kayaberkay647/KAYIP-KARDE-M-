# Altyazı cümleleri (yazıdan okunan) + ses enerjisi → kelime zamanları (kaynak saniyesi)
import subprocess, numpy as np
def kelimeler(wav, cumleler, esik=0.25, pay=0.12):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', wav, '-af', 'highpass=f=200,lowpass=f=3400', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    hop = 320; n = len(x) // hop
    r = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
    ref = np.percentile(r[r > 0.01], 70)
    ses = np.convolve((r > esik * ref).astype(float), np.ones(3) / 3, 'same') > 0.5
    out = []
    for a, b, m in cumleler:
        ia, ib = int(a / 0.02), min(n, int((b + pay) / 0.02))
        idx = [i for i in range(ia, ib) if ses[i]]
        if len(idx) < 6: idx = list(range(ia, ib))
        w = m.split(); agr = np.array([len(k) + 1.5 for k in w], float); cum = np.concatenate([[0], np.cumsum(agr)]) / agr.sum()
        T = len(idx)
        for j, k in enumerate(w):
            s0 = idx[min(T - 1, int(cum[j] * T))]; e0 = idx[min(T - 1, max(int(cum[j + 1] * T) - 1, int(cum[j] * T)))]
            out.append({'k': k, 'a': round(s0 * 0.02, 3), 'b': round(e0 * 0.02 + 0.02, 3)})
    return out
