import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchTrends } from '../lib/api';
import { pathogenCounts as fallbackCounts } from '../data/amrData';

const COLORS = ['#22c55e','#f59e0b','#ef4444','#3b82f6','#a855f7','#ec4899'];
const PATHOGEN_KEYS = ['E. coli','Klebsiella pneumoniae','Pseudomonas aeruginosa','Acinetobacter baumannii','Staphylococcus aureus','Enterococcus faecium'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="tooltip-label">{label}</p>
        {payload.map((p,i) => <p key={i} style={{ color: p.color }}>{p.name}: {Math.round(p.value)}%</p>)}
      </div>
    );
  }
  return null;
};

export default function Trends() {
  const [trendData, setTrendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePathogens, setActivePathogens] = useState(['E. coli','Klebsiella pneumoniae']);

  useEffect(() => {
    fetchTrends()
      .then(data => { setTrendData(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <div className="trends-page"><div className="page-header"><h2>Trend Analysis</h2></div><div className="loading-state">Loading trends…</div></div>;
  if (error) return <div className="trends-page"><div className="page-header"><h2>Trend Analysis</h2></div><div className="error-state">⚠ {error}</div></div>;

  // Pathogen count bar chart data
  const countData = (trendData?.pathogenCounts?.length > 0 ? trendData.pathogenCounts : fallbackCounts)
    .map((p, i) => ({ ...p, fill: COLORS[i] }));

  // Weekly trend line chart
  const weeks = trendData?.weeklyTrends
    ? Object.values(trendData.weeklyTrends)[0]?.map(d => d.week) || []
    : [];

  const lineChartData = weeks.map((week, i) => {
    const row = { week };
    PATHOGEN_KEYS.forEach(p => {
      const series = trendData?.weeklyTrends?.[p];
      row[p] = series?.[i]?.resistance ?? null;
    });
    return row;
  });

  const abData = trendData?.antibioticComparison?.length > 0
    ? trendData.antibioticComparison
    : [
        { ab: 'Ampicillin', ecoli: 82, klebs: 95 },
        { ab: 'Ceftriaxone', ecoli: 74, klebs: 78 },
        { ab: 'Ciprofloxacin', ecoli: 75, klebs: 72 },
        { ab: 'Meropenem', ecoli: 18, klebs: 42 },
        { ab: 'Amikacin', ecoli: 22, klebs: 35 },
        { ab: 'Colistin', ecoli: 4, klebs: 6 },
      ];

  return (
    <div className="trends-page">
      <div className="page-header">
        <h2>Trend Analysis</h2>
        <p>Resistance patterns over time — updated as culture data is logged</p>
      </div>
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Most Common Pathogens (Culture Entries)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={countData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="name" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis tick={{ fill: '#888', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 8 }} />
              <Bar dataKey="count" radius={[4,4,0,0]} fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-card">
          <h3>Weekly Resistance Trend (% resistant)</h3>
          <div className="pathogen-toggles">
            {PATHOGEN_KEYS.map((p, i) => (
              <button key={p}
                className={`toggle-btn ${activePathogens.includes(p) ? 'active' : ''}`}
                style={activePathogens.includes(p) ? { borderColor: COLORS[i], color: COLORS[i] } : {}}
                onClick={() => setActivePathogens(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])}>
                {p.split(' ').slice(0,2).join(' ')}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="week" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#888', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              {PATHOGEN_KEYS.map((p, i) =>
                activePathogens.includes(p)
                  ? <Line key={p} type="monotone" dataKey={p} stroke={COLORS[i]} strokeWidth={2} dot={false} name={p} connectNulls />
                  : null
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-card wide">
          <h3>Antibiotic-wise Resistance Rate — E. coli vs K. pneumoniae</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={abData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="ab" tick={{ fill: '#888', fontSize: 11 }} />
              <YAxis tick={{ fill: '#888', fontSize: 11 }} unit="%" />
              <Tooltip contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 8 }} />
              <Legend wrapperStyle={{ color: '#888', fontSize: 12 }} />
              <Bar dataKey="ecoli" name="E. coli" fill="#22c55e" radius={[3,3,0,0]} />
              <Bar dataKey="klebs" name="K. pneumoniae" fill="#f59e0b" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
