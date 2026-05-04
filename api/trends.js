// api/trends.js
// GET /api/trends — returns weekly resistance trends per pathogen + pathogen counts

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // ── Pathogen counts from culture_entries ─────────────────────
    const { data: countData, error: cErr } = await supabase
      .from('culture_entries')
      .select('pathogen_id, pathogens(name)');
    if (cErr) throw cErr;

    const counts = {};
    for (const row of countData) {
      const name = row.pathogens?.name;
      if (name) counts[name] = (counts[name] || 0) + 1;
    }

    // ── Weekly resistance: entries in last 8 weeks ───────────────
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

    const { data: weeklyData, error: wErr } = await supabase
      .from('culture_entries')
      .select(`
        entered_at,
        pathogens ( name ),
        culture_results ( result )
      `)
      .gte('entered_at', eightWeeksAgo.toISOString());
    if (wErr) throw wErr;

    // Group by week number and pathogen
    const weeklyMap = {}; // { 'W1': { 'E. coli': { total: 0, resistant: 0 } } }

    for (const entry of weeklyData) {
      const date = new Date(entry.entered_at);
      const weekNum = getWeekNumber(date);
      const weekLabel = `W${weekNum}`;
      const pathogen = entry.pathogens?.name;
      if (!pathogen) continue;

      if (!weeklyMap[weekLabel]) weeklyMap[weekLabel] = {};
      if (!weeklyMap[weekLabel][pathogen]) {
        weeklyMap[weekLabel][pathogen] = { total: 0, resistant: 0 };
      }

      const results = entry.culture_results || [];
      weeklyMap[weekLabel][pathogen].total += results.length;
      weeklyMap[weekLabel][pathogen].resistant += results.filter(r => r.result === 'R').length;
    }

    // Convert to chart format
    const pathogens = [
      'E. coli', 'Klebsiella pneumoniae', 'Pseudomonas aeruginosa',
      'Acinetobacter baumannii', 'Staphylococcus aureus', 'Enterococcus faecium'
    ];

    // Build 8 week labels
    const weeks = Array.from({ length: 8 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (7 * (7 - i)));
      return `W${getWeekNumber(d)}`;
    });

    const trendSeries = {};
    for (const pathogen of pathogens) {
      trendSeries[pathogen] = weeks.map(week => {
        const d = weeklyMap[week]?.[pathogen];
        const localRate = d && d.total > 0 ? (d.resistant / d.total) * 100 : null;
        return { week, resistance: localRate ?? null };
      });
    }

    // ── Antibiotic-wise comparison (E. coli vs K. pneumoniae from blended view) ─
    const { data: blendedData, error: bErr } = await supabase
      .from('blended_resistance')
      .select('pathogen, antibiotic, blended_pct')
      .in('pathogen', ['E. coli', 'Klebsiella pneumoniae'])
      .in('antibiotic', ['Ampicillin', 'Ceftriaxone', 'Ciprofloxacin', 'Meropenem', 'Amikacin', 'Colistin']);
    if (bErr) throw bErr;

    const abComparison = {};
    for (const row of blendedData) {
      if (!abComparison[row.antibiotic]) abComparison[row.antibiotic] = { ab: row.antibiotic };
      if (row.pathogen === 'E. coli') abComparison[row.antibiotic].ecoli = row.blended_pct;
      if (row.pathogen === 'Klebsiella pneumoniae') abComparison[row.antibiotic].klebs = row.blended_pct;
    }

    return res.status(200).json({
      pathogenCounts: Object.entries(counts).map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      weeklyTrends: trendSeries,
      antibioticComparison: Object.values(abComparison),
    });
  } catch (err) {
    console.error('trends error:', err);
    return res.status(500).json({ error: err.message });
  }
}

function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}
