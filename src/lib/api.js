// src/lib/api.js
// Central API client — reads VITE_API_BASE from .env

const BASE = import.meta.env.VITE_API_BASE || '';

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error ${res.status}`);
  }
  return res.json();
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error ${res.status}`);
  }
  return res.json();
}

// ── Heatmap ────────────────────────────────────────────────────────
// Returns { pathogen, data: { [antibiotic]: { base, blended, localCount } } }
export const fetchHeatmap = (pathogen) =>
  get(`/api/heatmap?pathogen=${encodeURIComponent(pathogen)}`);

// Returns { data: { [pathogen]: { [antibiotic]: { base, blended, localCount } } } }
export const fetchAllHeatmap = () => get('/api/heatmap');

// ── Reference data ─────────────────────────────────────────────────
export const fetchPathogens = () => get('/api/pathogens');
export const fetchPathogensWithAntibiotics = () => get('/api/pathogens?withAntibiotics=true');
export const fetchAntibiotics = () => get('/api/antibiotics');

// ── Prescribe ──────────────────────────────────────────────────────
// Returns { pathogen, site, firstLine, secondLine, avoid }
export const fetchPrescription = (pathogen, site) =>
  get(`/api/prescribe?pathogen=${encodeURIComponent(pathogen)}&site=${encodeURIComponent(site)}`);

// ── Culture log ────────────────────────────────────────────────────
// POST body: { patientId, pathogenName, infectionSite, ward, results: { [abName]: 'S'|'I'|'R' } }
export const saveCultureEntry = (data) => post('/api/culture', data);

// GET recent entries
export const fetchCultureEntries = () => get('/api/culture');

// ── Trends ─────────────────────────────────────────────────────────
// Returns { pathogenCounts, weeklyTrends, antibioticComparison }
export const fetchTrends = () => get('/api/trends');
