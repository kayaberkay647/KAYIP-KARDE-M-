// Sade grafikler: tek seri sütun grafiği ve satır içi çubuklu sıralı liste.
// Kurallar: ince sütunlar (≤24px), uçta 4px yuvarlak, tabanda düz; ince ızgara; seçici etiket; her sütunda ipucu; tablo görünümü.
import { useState, type ReactNode } from 'react';

function niceMax(max: number) {
  if (max <= 0) return { top: 1, step: 0.25 };
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough) ?? 10 * pow;
  return { top: Math.ceil(max / step) * step, step };
}

const compact = new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 });
const full = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const tick = (v: number, top: number) => (top >= 10_000 ? compact.format(v) : full.format(v));

export interface ColumnDatum {
  key: string;
  label: string;
  longLabel: string;
  value: number;
}

export function ColumnChart({ data, format, unitLabel, height = 190 }: { data: ColumnDatum[]; format: (v: number) => string; unitLabel: string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(0, ...data.map((d) => d.value));
  const { top, step } = niceMax(max);
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  const maxIndex = data.findIndex((d) => d.value === max && max > 0);
  const every = data.length > 10 ? 2 : 1;

  return (
    <div className="viz">
      <div className="viz-toolbar">
        <span className="muted small">{unitLabel}</span>
        <button className="link-btn small" onClick={() => setTable(!table)}>
          {table ? 'Grafik olarak göster' : 'Tablo olarak göster'}
        </button>
      </div>
      {table ? (
        <table className="table compact">
          <thead>
            <tr>
              <th>Gün</th>
              <th className="num">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.key}>
                <td>{d.longLabel}</td>
                <td className="num">{format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="colchart" style={{ height }}>
          <div className="colchart-axis" aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} style={{ bottom: `${(t / top) * 100}%` }}>
                {tick(t, top)}
              </span>
            ))}
          </div>
          <div className="colchart-plot">
            {ticks.map((t) => (
              <div key={t} className={`colchart-grid ${t === 0 ? 'base' : ''}`} style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
            <div className="colchart-cols">
              {data.map((d, i) => (
                <div
                  key={d.key}
                  className={`colchart-slot ${hover === i ? 'hover' : ''}`}
                  tabIndex={0}
                  aria-label={`${d.longLabel}: ${format(d.value)}`}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                >
                  <div className="colchart-bar" style={{ height: `${(d.value / top) * 100}%` }}>
                    {i === maxIndex && hover === null && <span className="colchart-cap">{tick(d.value, top)}</span>}
                  </div>
                  {hover === i && (
                    <div className={`viz-tip ${i > data.length / 2 ? 'left' : ''}`} style={{ bottom: `${Math.min((d.value / top) * 100, 85)}%` }}>
                      <strong>{format(d.value)}</strong>
                      <span>{d.longLabel}</span>
                    </div>
                  )}
                  <span className="colchart-x">{i % every === (data.length - 1) % every ? d.label : ''}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export interface BarRow {
  key: string | number;
  label: ReactNode;
  sub?: ReactNode;
  value: number;
  display: string;
  onClick?: () => void;
}

/** Sıralı liste: ad, oransal çubuk, değer. Değerler metin renginde; çubuk tek renk. */
export function BarList({ rows, valueHeader, nameHeader }: { rows: BarRow[]; valueHeader: string; nameHeader: string }) {
  const max = Math.max(0, ...rows.map((r) => r.value));
  return (
    <table className="table barlist">
      <thead>
        <tr>
          <th>{nameHeader}</th>
          <th className="barlist-barcol" aria-hidden="true" />
          <th className="num">{valueHeader}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className={r.onClick ? 'clickable' : ''} onClick={r.onClick}>
            <td>
              <div className="barlist-name">{r.label}</div>
              {r.sub && <div className="muted small">{r.sub}</div>}
            </td>
            <td className="barlist-barcol" aria-hidden="true">
              <div className="barlist-track">
                <div className="barlist-bar" style={{ width: `${max > 0 ? Math.max((r.value / max) * 100, r.value > 0 ? 1 : 0) : 0}%` }} />
              </div>
            </td>
            <td className="num">{r.display}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
