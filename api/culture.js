// api/culture.js
// POST /api/culture  — save a new culture entry
// GET  /api/culture  — list recent entries (last 50)

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // ── GET: list recent entries ──────────────────────────────────────
  if (req.method === 'GET') {
    try {
      const { data: entries, error: eErr } = await supabase
        .from('culture_entries')
        .select(`
          id,
          patient_id,
          infection_site,
          ward,
          entered_at,
          pathogens ( name ),
          culture_results (
            result,
            antibiotics ( name )
          )
        `)
        .order('entered_at', { ascending: false })
        .limit(50);

      if (eErr) throw eErr;

      const formatted = entries.map(e => ({
        id: e.id,
        patientId: e.patient_id,
        pathogen: e.pathogens?.name,
        infectionSite: e.infection_site,
        ward: e.ward,
        date: e.entered_at,
        results: Object.fromEntries(
          (e.culture_results || []).map(r => [r.antibiotics?.name, r.result])
        ),
      }));

      return res.status(200).json({ data: formatted });
    } catch (err) {
      console.error('culture GET error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  // ── POST: save a new culture entry ───────────────────────────────
  if (req.method === 'POST') {
    const { patientId, pathogenName, infectionSite, ward, results } = req.body;

    // Validate
    if (!pathogenName || !results || Object.keys(results).length === 0) {
      return res.status(400).json({ error: 'pathogenName and results are required' });
    }
    const validResults = ['S', 'I', 'R'];
    for (const [ab, r] of Object.entries(results)) {
      if (!validResults.includes(r)) {
        return res.status(400).json({ error: `Invalid result "${r}" for ${ab}. Must be S, I, or R.` });
      }
    }

    try {
      // 1. Resolve pathogen ID
      const { data: pathogenRow, error: pErr } = await supabase
        .from('pathogens')
        .select('id')
        .eq('name', pathogenName)
        .single();
      if (pErr || !pathogenRow) {
        return res.status(400).json({ error: `Pathogen "${pathogenName}" not found` });
      }

      // 2. Resolve antibiotic IDs
      const antibioticNames = Object.keys(results);
      const { data: abRows, error: abErr } = await supabase
        .from('antibiotics')
        .select('id, name')
        .in('name', antibioticNames);
      if (abErr) throw abErr;

      const abMap = Object.fromEntries(abRows.map(a => [a.name, a.id]));

      // 3. Insert culture entry
      const { data: entry, error: entryErr } = await supabase
        .from('culture_entries')
        .insert({
          patient_id: patientId || null,
          pathogen_id: pathogenRow.id,
          infection_site: infectionSite || null,
          ward: ward || null,
        })
        .select('id')
        .single();
      if (entryErr) throw entryErr;

      // 4. Insert S/I/R results
      const resultRows = Object.entries(results)
        .filter(([abName]) => abMap[abName])
        .map(([abName, result]) => ({
          entry_id: entry.id,
          antibiotic_id: abMap[abName],
          result,
        }));

      if (resultRows.length > 0) {
        const { error: rErr } = await supabase
          .from('culture_results')
          .insert(resultRows);
        if (rErr) throw rErr;
      }

      return res.status(201).json({
        message: 'Culture entry saved',
        entryId: entry.id,
        resultsLogged: resultRows.length,
      });
    } catch (err) {
      console.error('culture POST error:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
