import { useState } from 'react';
import { Activity, Pill, TrendingUp, FlaskConical } from 'lucide-react';
import Heatmap from './components/Heatmap';
import Prescribe from './components/Prescribe';
import Trends from './components/Trends';
import CultureLog from './components/CultureLog';
import './App.css';

const TABS = [
  { id: 'heatmap', label: 'Resistance Heatmap', icon: Activity },
  { id: 'prescribe', label: 'Prescribe', icon: Pill },
  { id: 'trends', label: 'Trend Analysis', icon: TrendingUp },
  { id: 'culture', label: 'Culture Log', icon: FlaskConical },
];

export default function App() {
  const [tab, setTab] = useState('heatmap');

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><Activity size={20} /></div>
          <div>
            <div className="brand-name">PathMapper</div>
            <div className="brand-sub">AMR Intelligence</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.id} className={`nav-item ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                <Icon size={16} />{t.label}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="data-source">ICMR 2022 Base Data</div>
        </div>
      </aside>
      <main className="main-content">
        {tab === 'heatmap' && <Heatmap />}
        {tab === 'prescribe' && <Prescribe />}
        {tab === 'trends' && <Trends />}
        {tab === 'culture' && <CultureLog />}
      </main>
    </div>
  );
}
