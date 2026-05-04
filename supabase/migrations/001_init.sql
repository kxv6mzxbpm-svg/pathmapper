-- PathMapper Database Schema
-- Run this in Supabase SQL Editor

-- ─────────────────────────────────────────
-- 1. PATHOGENS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pathogens (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  gram_type TEXT CHECK (gram_type IN ('positive', 'negative', 'other')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO pathogens (name, gram_type) VALUES
  ('E. coli', 'negative'),
  ('Klebsiella pneumoniae', 'negative'),
  ('Pseudomonas aeruginosa', 'negative'),
  ('Acinetobacter baumannii', 'negative'),
  ('Staphylococcus aureus', 'positive'),
  ('Enterococcus faecium', 'positive')
ON CONFLICT (name) DO NOTHING;

-- ─────────────────────────────────────────
-- 2. ANTIBIOTICS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS antibiotics (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  class TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO antibiotics (name, class) VALUES
  ('Ampicillin', 'Penicillin'),
  ('Amoxicillin-Clav', 'Beta-lactam/BLI'),
  ('Piperacillin-Taz', 'Beta-lactam/BLI'),
  ('Ceftriaxone', 'Cephalosporin 3G'),
  ('Cefepime', 'Cephalosporin 4G'),
  ('Meropenem', 'Carbapenem'),
  ('Imipenem', 'Carbapenem'),
  ('Amikacin', 'Aminoglycoside'),
  ('Gentamicin', 'Aminoglycoside'),
  ('Ciprofloxacin', 'Fluoroquinolone'),
  ('Levofloxacin', 'Fluoroquinolone'),
  ('Colistin', 'Polymyxin'),
  ('Tigecycline', 'Glycylcycline'),
  ('Vancomycin', 'Glycopeptide'),
  ('Linezolid', 'Oxazolidinone')
ON CONFLICT (name) DO NOTHING;

-- ─────────────────────────────────────────
-- 3. BASE RESISTANCE RATES (ICMR 2022)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS base_resistance (
  id SERIAL PRIMARY KEY,
  pathogen_id INTEGER REFERENCES pathogens(id) ON DELETE CASCADE,
  antibiotic_id INTEGER REFERENCES antibiotics(id) ON DELETE CASCADE,
  resistance_pct NUMERIC(5,2),  -- NULL = not applicable
  source TEXT DEFAULT 'ICMR 2022',
  UNIQUE(pathogen_id, antibiotic_id)
);

-- Populate base resistance from ICMR 2022
INSERT INTO base_resistance (pathogen_id, antibiotic_id, resistance_pct)
SELECT p.id, a.id, v.pct
FROM (VALUES
  ('E. coli', 'Ampicillin', 82),
  ('E. coli', 'Amoxicillin-Clav', 61),
  ('E. coli', 'Piperacillin-Taz', 38),
  ('E. coli', 'Ceftriaxone', 74),
  ('E. coli', 'Cefepime', 54),
  ('E. coli', 'Meropenem', 18),
  ('E. coli', 'Imipenem', 16),
  ('E. coli', 'Amikacin', 22),
  ('E. coli', 'Gentamicin', 58),
  ('E. coli', 'Ciprofloxacin', 75),
  ('E. coli', 'Levofloxacin', 71),
  ('E. coli', 'Colistin', 4),
  ('E. coli', 'Tigecycline', 8),

  ('Klebsiella pneumoniae', 'Ampicillin', 95),
  ('Klebsiella pneumoniae', 'Amoxicillin-Clav', 72),
  ('Klebsiella pneumoniae', 'Piperacillin-Taz', 65),
  ('Klebsiella pneumoniae', 'Ceftriaxone', 78),
  ('Klebsiella pneumoniae', 'Cefepime', 68),
  ('Klebsiella pneumoniae', 'Meropenem', 42),
  ('Klebsiella pneumoniae', 'Imipenem', 40),
  ('Klebsiella pneumoniae', 'Amikacin', 35),
  ('Klebsiella pneumoniae', 'Gentamicin', 61),
  ('Klebsiella pneumoniae', 'Ciprofloxacin', 72),
  ('Klebsiella pneumoniae', 'Levofloxacin', 70),
  ('Klebsiella pneumoniae', 'Colistin', 6),
  ('Klebsiella pneumoniae', 'Tigecycline', 14),

  ('Pseudomonas aeruginosa', 'Piperacillin-Taz', 38),
  ('Pseudomonas aeruginosa', 'Cefepime', 34),
  ('Pseudomonas aeruginosa', 'Meropenem', 41),
  ('Pseudomonas aeruginosa', 'Imipenem', 45),
  ('Pseudomonas aeruginosa', 'Amikacin', 29),
  ('Pseudomonas aeruginosa', 'Gentamicin', 42),
  ('Pseudomonas aeruginosa', 'Ciprofloxacin', 38),
  ('Pseudomonas aeruginosa', 'Levofloxacin', 40),
  ('Pseudomonas aeruginosa', 'Colistin', 5),

  ('Acinetobacter baumannii', 'Ampicillin', 98),
  ('Acinetobacter baumannii', 'Amoxicillin-Clav', 88),
  ('Acinetobacter baumannii', 'Piperacillin-Taz', 85),
  ('Acinetobacter baumannii', 'Ceftriaxone', 92),
  ('Acinetobacter baumannii', 'Cefepime', 78),
  ('Acinetobacter baumannii', 'Meropenem', 74),
  ('Acinetobacter baumannii', 'Imipenem', 71),
  ('Acinetobacter baumannii', 'Amikacin', 62),
  ('Acinetobacter baumannii', 'Gentamicin', 74),
  ('Acinetobacter baumannii', 'Ciprofloxacin', 81),
  ('Acinetobacter baumannii', 'Levofloxacin', 79),
  ('Acinetobacter baumannii', 'Colistin', 8),
  ('Acinetobacter baumannii', 'Tigecycline', 22),

  ('Staphylococcus aureus', 'Ampicillin', 80),
  ('Staphylococcus aureus', 'Amoxicillin-Clav', 42),
  ('Staphylococcus aureus', 'Piperacillin-Taz', 35),
  ('Staphylococcus aureus', 'Ceftriaxone', 44),
  ('Staphylococcus aureus', 'Cefepime', 40),
  ('Staphylococcus aureus', 'Amikacin', 28),
  ('Staphylococcus aureus', 'Gentamicin', 38),
  ('Staphylococcus aureus', 'Ciprofloxacin', 52),
  ('Staphylococcus aureus', 'Levofloxacin', 48),
  ('Staphylococcus aureus', 'Tigecycline', 3),
  ('Staphylococcus aureus', 'Vancomycin', 2),
  ('Staphylococcus aureus', 'Linezolid', 1),

  ('Enterococcus faecium', 'Ampicillin', 78),
  ('Enterococcus faecium', 'Amoxicillin-Clav', 72),
  ('Enterococcus faecium', 'Piperacillin-Taz', 68),
  ('Enterococcus faecium', 'Gentamicin', 52),
  ('Enterococcus faecium', 'Ciprofloxacin', 71),
  ('Enterococcus faecium', 'Levofloxacin', 68),
  ('Enterococcus faecium', 'Tigecycline', 12),
  ('Enterococcus faecium', 'Vancomycin', 28),
  ('Enterococcus faecium', 'Linezolid', 4)
) AS v(pathogen_name, antibiotic_name, pct)
JOIN pathogens p ON p.name = v.pathogen_name
JOIN antibiotics a ON a.name = v.antibiotic_name
ON CONFLICT (pathogen_id, antibiotic_id) DO NOTHING;

-- ─────────────────────────────────────────
-- 4. CULTURE LOG ENTRIES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS culture_entries (
  id SERIAL PRIMARY KEY,
  patient_id TEXT,
  pathogen_id INTEGER REFERENCES pathogens(id) ON DELETE CASCADE,
  infection_site TEXT,
  ward TEXT,
  entered_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- 5. CULTURE RESULTS (S/I/R per antibiotic)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS culture_results (
  id SERIAL PRIMARY KEY,
  entry_id INTEGER REFERENCES culture_entries(id) ON DELETE CASCADE,
  antibiotic_id INTEGER REFERENCES antibiotics(id) ON DELETE CASCADE,
  result CHAR(1) CHECK (result IN ('S', 'I', 'R')),
  UNIQUE(entry_id, antibiotic_id)
);

-- ─────────────────────────────────────────
-- 6. HELPFUL VIEW: blended resistance
-- ─────────────────────────────────────────
CREATE OR REPLACE VIEW blended_resistance AS
WITH local_rates AS (
  SELECT
    ce.pathogen_id,
    cr.antibiotic_id,
    COUNT(*) AS total,
    COUNT(*) FILTER (WHERE cr.result = 'R') AS resistant
  FROM culture_results cr
  JOIN culture_entries ce ON ce.id = cr.entry_id
  GROUP BY ce.pathogen_id, cr.antibiotic_id
)
SELECT
  p.name AS pathogen,
  a.name AS antibiotic,
  br.resistance_pct AS base_pct,
  lr.total AS local_total,
  lr.resistant AS local_resistant,
  CASE
    WHEN lr.total IS NULL OR lr.total = 0 THEN br.resistance_pct
    ELSE ROUND(
      (LEAST(lr.total::numeric / 10, 0.6) * (lr.resistant::numeric / lr.total * 100))
      + ((1 - LEAST(lr.total::numeric / 10, 0.6)) * br.resistance_pct),
      1
    )
  END AS blended_pct
FROM base_resistance br
JOIN pathogens p ON p.id = br.pathogen_id
JOIN antibiotics a ON a.id = br.antibiotic_id
LEFT JOIN local_rates lr
  ON lr.pathogen_id = br.pathogen_id
  AND lr.antibiotic_id = br.antibiotic_id;
