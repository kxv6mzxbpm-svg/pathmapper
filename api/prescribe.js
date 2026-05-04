// api/prescribe.js
// GET /api/prescribe?pathogen=E.+coli&site=UTI
// Returns ranked recommendations with local blended resistance %

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Recommendation rules (same as frontend static data, but now served from API)
const RECOMMENDATIONS = {
  "E. coli": {
    "UTI": { firstLine: ["Nitrofurantoin","Fosfomycin"], secondLine: ["Amikacin","Meropenem"], avoid: ["Ciprofloxacin","Ampicillin","Ceftriaxone"] },
    "Blood / Bacteremia": { firstLine: ["Meropenem","Piperacillin-Taz"], secondLine: ["Amikacin","Cefepime"], avoid: ["Ciprofloxacin","Ampicillin"] },
    "Pneumonia": { firstLine: ["Meropenem","Piperacillin-Taz"], secondLine: ["Cefepime","Amikacin"], avoid: ["Ampicillin","Ceftriaxone"] },
    "Intra-abdominal": { firstLine: ["Meropenem","Piperacillin-Taz"], secondLine: ["Cefepime + Metronidazole"], avoid: ["Ciprofloxacin","Ampicillin"] },
    "Wound / Skin": { firstLine: ["Amoxicillin-Clav","Cefepime"], secondLine: ["Meropenem"], avoid: ["Ampicillin","Ciprofloxacin"] },
    "Meningitis": { firstLine: ["Meropenem"], secondLine: ["Amikacin (intrathecal)"], avoid: ["Ceftriaxone","Ciprofloxacin"] },
  },
  "Klebsiella pneumoniae": {
    "UTI": { firstLine: ["Amikacin","Fosfomycin"], secondLine: ["Meropenem","Colistin"], avoid: ["Ciprofloxacin","Ceftriaxone","Ampicillin"] },
    "Blood / Bacteremia": { firstLine: ["Meropenem","Amikacin"], secondLine: ["Colistin + Meropenem"], avoid: ["Ciprofloxacin","Ceftriaxone"] },
    "Pneumonia": { firstLine: ["Meropenem","Amikacin"], secondLine: ["Colistin"], avoid: ["Ceftriaxone","Ciprofloxacin"] },
    "Intra-abdominal": { firstLine: ["Meropenem"], secondLine: ["Amikacin + Metronidazole"], avoid: ["Ciprofloxacin","Ceftriaxone"] },
    "Wound / Skin": { firstLine: ["Meropenem","Amikacin"], secondLine: ["Colistin"], avoid: ["Ampicillin","Ceftriaxone"] },
    "Meningitis": { firstLine: ["Meropenem"], secondLine: ["Colistin (intrathecal)"], avoid: ["Ceftriaxone","Ciprofloxacin"] },
  },
  "Pseudomonas aeruginosa": {
    "UTI": { firstLine: ["Piperacillin-Taz","Amikacin"], secondLine: ["Meropenem","Colistin"], avoid: ["Ceftriaxone","Ampicillin"] },
    "Blood / Bacteremia": { firstLine: ["Meropenem","Piperacillin-Taz"], secondLine: ["Colistin"], avoid: ["Ceftriaxone","Ampicillin"] },
    "Pneumonia": { firstLine: ["Piperacillin-Taz","Cefepime"], secondLine: ["Meropenem","Colistin"], avoid: ["Ceftriaxone","Ampicillin"] },
    "Intra-abdominal": { firstLine: ["Piperacillin-Taz","Meropenem"], secondLine: ["Colistin"], avoid: ["Ampicillin","Ceftriaxone"] },
    "Wound / Skin": { firstLine: ["Piperacillin-Taz","Cefepime"], secondLine: ["Meropenem"], avoid: ["Ampicillin"] },
    "Meningitis": { firstLine: ["Meropenem"], secondLine: ["Colistin (intrathecal)"], avoid: ["Ceftriaxone","Ampicillin"] },
  },
  "Acinetobacter baumannii": {
    "UTI": { firstLine: ["Colistin","Tigecycline"], secondLine: ["Meropenem + Colistin"], avoid: ["Ciprofloxacin","Ceftriaxone","Ampicillin"] },
    "Blood / Bacteremia": { firstLine: ["Colistin + Meropenem","Tigecycline"], secondLine: ["Colistin + Rifampicin"], avoid: ["Ciprofloxacin","Ceftriaxone"] },
    "Pneumonia": { firstLine: ["Colistin + Meropenem"], secondLine: ["Tigecycline"], avoid: ["Ciprofloxacin","Ceftriaxone"] },
    "Intra-abdominal": { firstLine: ["Tigecycline + Colistin"], secondLine: ["Meropenem + Colistin"], avoid: ["Ceftriaxone","Ampicillin"] },
    "Wound / Skin": { firstLine: ["Colistin","Tigecycline"], secondLine: ["Meropenem"], avoid: ["Ceftriaxone","Ciprofloxacin"] },
    "Meningitis": { firstLine: ["Colistin (intrathecal)"], secondLine: ["Polymyxin B"], avoid: ["All cephalosporins","Ciprofloxacin"] },
  },
  "Staphylococcus aureus": {
    "UTI": { firstLine: ["Vancomycin","Linezolid"], secondLine: ["Daptomycin"], avoid: ["Ampicillin","Ciprofloxacin"] },
    "Blood / Bacteremia": { firstLine: ["Vancomycin","Daptomycin"], secondLine: ["Linezolid"], avoid: ["Ampicillin","Ciprofloxacin"] },
    "Pneumonia": { firstLine: ["Linezolid","Vancomycin"], secondLine: ["Daptomycin"], avoid: ["Ampicillin","Ciprofloxacin"] },
    "Intra-abdominal": { firstLine: ["Vancomycin","Linezolid"], secondLine: ["Daptomycin"], avoid: ["Ampicillin"] },
    "Wound / Skin": { firstLine: ["Vancomycin","Linezolid"], secondLine: ["Tigecycline"], avoid: ["Ampicillin","Ciprofloxacin"] },
    "Meningitis": { firstLine: ["Vancomycin + Rifampicin"], secondLine: ["Linezolid"], avoid: ["Ampicillin","Ciprofloxacin"] },
  },
  "Enterococcus faecium": {
    "UTI": { firstLine: ["Linezolid","Daptomycin"], secondLine: ["Tigecycline"], avoid: ["Vancomycin (if VRE)","Ampicillin","Ciprofloxacin"] },
    "Blood / Bacteremia": { firstLine: ["Daptomycin","Linezolid"], secondLine: ["Tigecycline"], avoid: ["Vancomycin (if VRE)","Ampicillin"] },
    "Pneumonia": { firstLine: ["Linezolid"], secondLine: ["Daptomycin"], avoid: ["Ampicillin","Ciprofloxacin"] },
    "Intra-abdominal": { firstLine: ["Linezolid","Tigecycline"], secondLine: ["Daptomycin"], avoid: ["Ampicillin"] },
    "Wound / Skin": { firstLine: ["Linezolid","Daptomycin"], secondLine: ["Tigecycline"], avoid: ["Ampicillin"] },
    "Meningitis": { firstLine: ["Linezolid"], secondLine: ["Daptomycin"], avoid: ["Vancomycin (if VRE)","Ampicillin"] },
  },
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { pathogen, site } = req.query;

  if (!pathogen || !site) {
    return res.status(400).json({ error: 'pathogen and site query params are required' });
  }

  const rec = RECOMMENDATIONS[pathogen]?.[site];
  if (!rec) {
    return res.status(404).json({ error: `No recommendation for ${pathogen} / ${site}` });
  }

  try {
    // Fetch blended resistance for this pathogen's recommended antibiotics
    const allDrugs = [...rec.firstLine, ...rec.secondLine, ...rec.avoid];

    const { data, error } = await supabase
      .from('blended_resistance')
      .select('antibiotic, blended_pct, local_total')
      .eq('pathogen', pathogen)
      .in('antibiotic', allDrugs);

    if (error) throw error;

    const resistanceMap = {};
    for (const row of data) {
      resistanceMap[row.antibiotic] = {
        blended: row.blended_pct,
        localCount: row.local_total || 0,
      };
    }

    const enrich = (drugs) => drugs.map(drug => ({
      drug,
      resistance: resistanceMap[drug] || null,
    }));

    return res.status(200).json({
      pathogen,
      site,
      firstLine: enrich(rec.firstLine),
      secondLine: enrich(rec.secondLine),
      avoid: enrich(rec.avoid),
    });
  } catch (err) {
    console.error('prescribe error:', err);
    return res.status(500).json({ error: err.message });
  }
}
