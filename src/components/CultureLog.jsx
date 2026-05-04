import { useState, useEffect } from 'react';
import { pathogens, antibiotics, baseResistanceData, infectionSites } from '../data/amrData';
import { saveCultureEntry, fetchCultureEntries } from '../lib/api';
import { Plus, CheckCircle } from 'lucide-react';

export default function CultureLog() {
  const [pathogen, setPathogen] = useState('');
  const [patientId, setPatientId] = useState('');
  const [infectionSite, setInfectionSite] = useState('');
  const [ward, setWard] = useState('');
  const [results, setResults] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  useEffect(() => {
    fetchCultureEntries()
      .then(res => { setEntries(res.data || []); setLoadingEntries(false); })
      .catch(() => setLoadingEntries(false));
  }, []);

  const setResult = (ab, val) => setResults(prev => ({ ...prev, [ab]: val }));

  const handleSave = async () => {
    if (!pathogen || Object.keys(results).length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await saveCultureEntry({ patientId, pathogenName: pathogen, infectionSite, ward, results });
      // Refresh entries list
      const res = await fetchCultureEntries();
      setEntries(res.data || []);
      setPathogen(''); setPatientId(''); setInfectionSite(''); setWard(''); setResults({});
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="culture-log-page">
      <div className="page-header">
        <h2>Culture Log</h2>
        <p>Enter culture report results — feeds back into heatmap and recommendations in real time</p>
      </div>
      <div className="culture-form">
        <div className="form-row">
          <div className="form-group">
            <label>Pathogen</label>
            <select value={pathogen} onChange={e => { setPathogen(e.target.value); setResults({}); }}>
              <option value="">— Select —</option>
              {pathogens.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Patient ID (optional)</label>
            <input type="text" placeholder="e.g. PT-2024-001" value={patientId} onChange={e => setPatientId(e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Infection Site (optional)</label>
            <select value={infectionSite} onChange={e => setInfectionSite(e.target.value)}>
              <option value="">— Select —</option>
              {infectionSites.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Ward (optional)</label>
            <input type="text" placeholder="e.g. ICU, Medicine Ward 3" value={ward} onChange={e => setWard(e.target.value)} />
          </div>
        </div>
        {pathogen && (
          <div className="sir-grid">
            {antibiotics.map(ab => {
              const applicable = baseResistanceData[pathogen]?.[ab] !== null && baseResistanceData[pathogen]?.[ab] !== undefined;
              if (!applicable) return null;
              return (
                <div key={ab} className="sir-row">
                  <span className="sir-ab">{ab}</span>
                  <div className="sir-buttons">
                    {['S','I','R'].map(v => (
                      <button key={v} className={`sir-btn ${v.toLowerCase()} ${results[ab] === v ? 'selected' : ''}`} onClick={() => setResult(ab, v)}>{v}</button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {error && <div className="error-state" style={{ marginBottom: 12 }}>⚠ {error}</div>}
        {pathogen && (
          <button className="save-btn" onClick={handleSave} disabled={saving}>
            {saved ? <><CheckCircle size={16} /> Saved!</> : saving ? 'Saving…' : <><Plus size={16} /> Save Culture Entry</>}
          </button>
        )}
      </div>
      <div className="entries-list">
        <h3>{loadingEntries ? 'Loading entries…' : `Recent Entries (${entries.length})`}</h3>
        {entries.slice(0, 10).map(entry => (
          <div key={entry.id} className="entry-card">
            <div className="entry-header">
              <span className="entry-pathogen">{entry.pathogen}</span>
              {entry.patientId && <span className="entry-id">{entry.patientId}</span>}
              {entry.infectionSite && <span className="entry-id">{entry.infectionSite}</span>}
              {entry.ward && <span className="entry-id">{entry.ward}</span>}
              <span className="entry-date">{new Date(entry.date).toLocaleDateString('en-IN')}</span>
            </div>
            <div className="entry-results">
              {Object.entries(entry.results || {}).map(([ab, val]) => (
                <span key={ab} className={`entry-result ${val.toLowerCase()}`}>{ab}: {val}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
