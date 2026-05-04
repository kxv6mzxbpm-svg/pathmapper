// api/heatmap.js
// Vercel Serverless Function
// GET /api/heatmap?pathogen=E.+coli

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { pathogen } = req.query;

  try {
    let query = supabase
      .from('blended_resistance')
      .select('pathogen, antibiotic, base_pct, local_total, blended_pct');

    if (pathogen) {
      query = query.eq('pathogen', pathogen);
    }

    const { data, error } = await query;
    if (error) throw error;

    // If no pathogen filter, group by pathogen
    if (!pathogen) {
      const grouped = {};
      for (const row of data) {
        if (!grouped[row.pathogen]) grouped[row.pathogen] = {};
        grouped[row.pathogen][row.antibiotic] = {
          base: row.base_pct,
          blended: row.blended_pct,
          localCount: row.local_total || 0,
        };
      }
      return res.status(200).json({ data: grouped });
    }

    // Single pathogen — return flat list
    const result = {};
    for (const row of data) {
      result[row.antibiotic] = {
        base: row.base_pct,
        blended: row.blended_pct,
        localCount: row.local_total || 0,
      };
    }

    return res.status(200).json({ pathogen, data: result });
  } catch (err) {
    console.error('heatmap error:', err);
    return res.status(500).json({ error: err.message });
  }
}
