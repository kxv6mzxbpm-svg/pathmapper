// api/pathogens.js
// GET /api/pathogens  — returns all pathogens
// GET /api/pathogens?withAntibiotics=true — returns pathogens with their applicable antibiotics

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
    const { withAntibiotics } = req.query;

    if (withAntibiotics === 'true') {
      // Return pathogens with their applicable antibiotic names
      const { data: pathogens, error: pErr } = await supabase
        .from('pathogens')
        .select('id, name, gram_type')
        .order('name');
      if (pErr) throw pErr;

      const { data: baseRes, error: bErr } = await supabase
        .from('base_resistance')
        .select('pathogen_id, antibiotics(name)')
        .not('resistance_pct', 'is', null);
      if (bErr) throw bErr;

      const pathogenAntibiotics = {};
      for (const row of baseRes) {
        if (!pathogenAntibiotics[row.pathogen_id]) {
          pathogenAntibiotics[row.pathogen_id] = [];
        }
        pathogenAntibiotics[row.pathogen_id].push(row.antibiotics.name);
      }

      const result = pathogens.map(p => ({
        ...p,
        antibiotics: pathogenAntibiotics[p.id] || [],
      }));

      return res.status(200).json({ data: result });
    }

    const { data, error } = await supabase
      .from('pathogens')
      .select('id, name, gram_type')
      .order('name');
    if (error) throw error;

    return res.status(200).json({ data });
  } catch (err) {
    console.error('pathogens error:', err);
    return res.status(500).json({ error: err.message });
  }
}
