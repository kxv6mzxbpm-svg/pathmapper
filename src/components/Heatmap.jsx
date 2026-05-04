import { useState, useEffect } from 'react';
import { fetchHeatmap } from '../lib/api';
import { pathogens, antibiotics } from '../data/amrData';

function getColor(value) {
  if (value === null || value === undefined) return { bg: '#1a1a1a', text: '#444', label: 'N/A' };
  if (value <= 20) return { bg: '#0d2b1a', bar: '#22c55e', text: '#86efac', label: 'Sensitive' };
  if (value <= 40) return { bg: '#1f2a0d', bar: '#84cc16', text: '#bef264', label: 'Low Risk' };
  if (value <= 60) return { bg: '#2a1f0d', bar: '#f59e0b', text: '#fcd34d', label: 'Moderate' };
  if (value <= 80) return { bg: '#2a140d', bar: '#f97316', text: '#fdba74', label: 'High' };
  return { bg: '#2a0d0d', bar: '#ef4444', text: '#fca5a5', label: 'Critical' };
}

export default function Heatmap() {
  const [selectedPathogen, setSelectedPathogen] = useState('E. coli');
  const [hoveredCell, setHoveredCell] = useState(null);
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchHeatmap(selectedPathogen)
      .then(res => { setData(res.data || {}); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [selectedPathogen]);

  const getValue = (antibiotic) => {
    const entry = data[antibiotic];
    if (!entry) return null;
    return entry.blended ?? entry.base ?? null;
  };

  return (
    <div className="heatmap-page">
      <div className="page-header">
        <h2>Resistance Heatmap</h2>
        <p>Antibiotic susceptibility profile — blended from ICMR 2022 + local culture data</p>
      </div>
      <div className="pathogen-tabs">
        {pathogens.map(p => (
          <button key={p} className={`tab-btn ${selectedPathogen === p ? 'active' : ''}`} onClick={() => setSelectedPathogen(p)}>{p}</button>
        ))}
      </div>
      <div className="legend">
        {[
          { label: '≤20% Sensitive', bar: '#22c55e', text: '#86efac' },
          { label: '21–40% Low', bar: '#84cc16', text: '#bef264' },
          { label: '41–60% Moderate', bar: '#f59e0b', text: '#fcd34d' },
          { label: '61–80% High', bar: '#f97316', text: '#fdba74' },
          { label: '>80% Critical', bar: '#ef4444', text: '#fca5a5' },
        ].map(l => (
          <div key={l.label} className="legend-item">
            <div className="legend-dot" style={{ background: l.bar }} />
            <span style={{ color: l.text }}>{l.label}</span>
          </div>
        ))}
      </div>
      {loading && <div className="loading-state">Loading resistance data…</div>}
      {error && <div className="error-state">⚠ {error}</div>}
      {!loading && !error && (
        <div className="grid-container">
          {antibiotics.map(ab => {
            const value = getValue(ab);
            const color = getColor(value);
            const entry = data[ab];
            return (
              <div key={ab} className={`resistance-cell ${hoveredCell === ab ? 'hovered' : ''}`}
                style={{ background: color.bg }}
                onMouseEnter={() => setHoveredCell(ab)}
                onMouseLeave={() => setHoveredCell(null)}>
                {value !== null && <div className="resistance-bar" style={{ width: `${value}%`, background: color.bar }} />}
                <div className="cell-content">
                  <span className="antibiotic-name">{ab}</span>
                  <span className="resistance-value" style={{ color: color.text }}>{value !== null ? `${Math.round(value)}%` : 'N/A'}</span>
                </div>
                {value !== null && (
                  <span className="cell-label" style={{ color: color.text }}>
                    {color.label}{entry?.localCount > 0 && <span className="local-badge"> · {entry.localCount} local</span>}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className="data-note">Source: ICMR AMR Surveillance Network 2022 · Blended 60/40 with local culture entries</div>
    </div>
  );
}
