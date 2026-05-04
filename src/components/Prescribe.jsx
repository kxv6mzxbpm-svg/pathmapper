import { useState } from 'react';
import { pathogens, infectionSites } from '../data/amrData';
import { fetchPrescription } from '../lib/api';
import { ShieldCheck, AlertTriangle, XCircle, ChevronRight } from 'lucide-react';

export default function Prescribe() {
  const [pathogen, setPathogen] = useState('');
  const [site, setSite] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = () => {
    if (!pathogen || !site) return;
    setLoading(true);
    setError(null);
    setResult(null);
    fetchPrescription(pathogen, site)
      .then(data => { setResult(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  };

  const renderDrug = (item, tier) => {
    const pct = item.resistance?.blended ?? item.resistance?.base ?? null;
    const color = pct === null ? '#888' : pct <= 30 ? '#22c55e' : pct <= 60 ? '#f59e0b' : '#ef4444';
    return (
      <div key={item.drug} className={`rec-drug ${tier}`}>
        <span className="drug-name">{item.drug}</span>
        {tier !== 'avoid-drug' ? (
          pct !== null
            ? <span className="drug-stat"><span className="stat-label">Local resistance</span><span className="stat-value" style={{ color }}>{Math.round(pct)}%</span></span>
            : <span className="drug-stat"><span className="stat-label">In vitro testing needed</span></span>
        ) : (
          <span className="avoid-tag">HIGH RESISTANCE</span>
        )}
      </div>
    );
  };

  return (
    <div className="prescribe-page">
      <div className="page-header">
        <h2>Clinical Decision Support</h2>
        <p>Select pathogen and infection site to get ranked antibiotic recommendations</p>
      </div>
      <div className="prescribe-form">
        <div className="form-group">
          <label>Pathogen Identified</label>
          <select value={pathogen} onChange={e => { setPathogen(e.target.value); setResult(null); }}>
            <option value="">— Select pathogen —</option>
            {pathogens.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Infection Site</label>
          <select value={site} onChange={e => { setSite(e.target.value); setResult(null); }}>
            <option value="">— Select site —</option>
            {infectionSites.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <button className={`submit-btn ${(!pathogen || !site) ? 'disabled' : ''}`} onClick={handleSubmit} disabled={!pathogen || !site || loading}>
          {loading ? 'Loading…' : <><ChevronRight size={18} /> Get Recommendations</>}
        </button>
      </div>
      {error && <div className="error-state">⚠ {error}</div>}
      {result && (
        <div className="recommendation-output">
          <div className="rec-header">
            <span className="rec-pathogen">{result.pathogen}</span>
            <span className="rec-sep">→</span>
            <span className="rec-site">{result.site}</span>
          </div>
          <div className="rec-section first-line">
            <div className="rec-section-title"><ShieldCheck size={16} />First-Line Options</div>
            {result.firstLine.map(item => renderDrug(item, 'first'))}
          </div>
          <div className="rec-section second-line">
            <div className="rec-section-title"><AlertTriangle size={16} />Second-Line / Alternatives</div>
            {result.secondLine.map(item => renderDrug(item, 'second'))}
          </div>
          <div className="rec-section avoid">
            <div className="rec-section-title"><XCircle size={16} />AVOID — High Local Resistance</div>
            {result.avoid.map(item => renderDrug(item, 'avoid-drug'))}
          </div>
          <div className="rec-disclaimer">
            ⚠ These recommendations are based on population-level surveillance data. Always correlate with patient-specific culture and sensitivity report. Clinical judgment supersedes algorithmic suggestions.
          </div>
        </div>
      )}
    </div>
  );
}
