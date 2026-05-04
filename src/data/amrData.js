// Real resistance rates from ICMR AMR Surveillance 2022 (India)
// Values represent % resistant (0-100)

export const pathogens = [
  "E. coli",
  "Klebsiella pneumoniae",
  "Pseudomonas aeruginosa",
  "Acinetobacter baumannii",
  "Staphylococcus aureus",
  "Enterococcus faecium",
];

export const antibiotics = [
  "Ampicillin",
  "Amoxicillin-Clav",
  "Piperacillin-Taz",
  "Ceftriaxone",
  "Cefepime",
  "Meropenem",
  "Imipenem",
  "Amikacin",
  "Gentamicin",
  "Ciprofloxacin",
  "Levofloxacin",
  "Colistin",
  "Tigecycline",
  "Vancomycin",
  "Linezolid",
];

// Base resistance rates from ICMR 2022 data
// [pathogen][antibiotic] = % resistant
export const baseResistanceData = {
  "E. coli": {
    "Ampicillin": 82,
    "Amoxicillin-Clav": 61,
    "Piperacillin-Taz": 38,
    "Ceftriaxone": 74,
    "Cefepime": 54,
    "Meropenem": 18,
    "Imipenem": 16,
    "Amikacin": 22,
    "Gentamicin": 58,
    "Ciprofloxacin": 75,
    "Levofloxacin": 71,
    "Colistin": 4,
    "Tigecycline": 8,
    "Vancomycin": null,
    "Linezolid": null,
  },
  "Klebsiella pneumoniae": {
    "Ampicillin": 95,
    "Amoxicillin-Clav": 72,
    "Piperacillin-Taz": 65,
    "Ceftriaxone": 78,
    "Cefepime": 68,
    "Meropenem": 42,
    "Imipenem": 40,
    "Amikacin": 35,
    "Gentamicin": 61,
    "Ciprofloxacin": 72,
    "Levofloxacin": 70,
    "Colistin": 6,
    "Tigecycline": 14,
    "Vancomycin": null,
    "Linezolid": null,
  },
  "Pseudomonas aeruginosa": {
    "Ampicillin": null,
    "Amoxicillin-Clav": null,
    "Piperacillin-Taz": 38,
    "Ceftriaxone": null,
    "Cefepime": 34,
    "Meropenem": 41,
    "Imipenem": 45,
    "Amikacin": 29,
    "Gentamicin": 42,
    "Ciprofloxacin": 38,
    "Levofloxacin": 40,
    "Colistin": 5,
    "Tigecycline": null,
    "Vancomycin": null,
    "Linezolid": null,
  },
  "Acinetobacter baumannii": {
    "Ampicillin": 98,
    "Amoxicillin-Clav": 88,
    "Piperacillin-Taz": 85,
    "Ceftriaxone": 92,
    "Cefepime": 78,
    "Meropenem": 74,
    "Imipenem": 71,
    "Amikacin": 62,
    "Gentamicin": 74,
    "Ciprofloxacin": 81,
    "Levofloxacin": 79,
    "Colistin": 8,
    "Tigecycline": 22,
    "Vancomycin": null,
    "Linezolid": null,
  },
  "Staphylococcus aureus": {
    "Ampicillin": 80,
    "Amoxicillin-Clav": 42,
    "Piperacillin-Taz": 35,
    "Ceftriaxone": 44,
    "Cefepime": 40,
    "Meropenem": null,
    "Imipenem": null,
    "Amikacin": 28,
    "Gentamicin": 38,
    "Ciprofloxacin": 52,
    "Levofloxacin": 48,
    "Colistin": null,
    "Tigecycline": 3,
    "Vancomycin": 2,
    "Linezolid": 1,
  },
  "Enterococcus faecium": {
    "Ampicillin": 78,
    "Amoxicillin-Clav": 72,
    "Piperacillin-Taz": 68,
    "Ceftriaxone": null,
    "Cefepime": null,
    "Meropenem": null,
    "Imipenem": null,
    "Amikacin": null,
    "Gentamicin": 52,
    "Ciprofloxacin": 71,
    "Levofloxacin": 68,
    "Colistin": null,
    "Tigecycline": 12,
    "Vancomycin": 28,
    "Linezolid": 4,
  },
};

export const infectionSites = [
  "UTI",
  "Blood / Bacteremia",
  "Pneumonia",
  "Wound / Skin",
  "Intra-abdominal",
  "Meningitis",
];

// First-line recommendations by pathogen + site
export const recommendations = {
  "E. coli": {
    "UTI": {
      firstLine: ["Nitrofurantoin", "Fosfomycin"],
      secondLine: ["Amikacin", "Meropenem"],
      avoid: ["Ciprofloxacin", "Ampicillin", "Ceftriaxone"],
    },
    "Blood / Bacteremia": {
      firstLine: ["Meropenem", "Piperacillin-Taz"],
      secondLine: ["Amikacin", "Cefepime"],
      avoid: ["Ciprofloxacin", "Ampicillin"],
    },
    "Pneumonia": {
      firstLine: ["Meropenem", "Piperacillin-Taz"],
      secondLine: ["Cefepime", "Amikacin"],
      avoid: ["Ampicillin", "Ceftriaxone"],
    },
    "Intra-abdominal": {
      firstLine: ["Meropenem", "Piperacillin-Taz"],
      secondLine: ["Cefepime + Metronidazole"],
      avoid: ["Ciprofloxacin", "Ampicillin"],
    },
    "Wound / Skin": {
      firstLine: ["Amoxicillin-Clav", "Cefepime"],
      secondLine: ["Meropenem"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
    "Meningitis": {
      firstLine: ["Meropenem"],
      secondLine: ["Amikacin (intrathecal)"],
      avoid: ["Ceftriaxone", "Ciprofloxacin"],
    },
  },
  "Klebsiella pneumoniae": {
    "UTI": {
      firstLine: ["Amikacin", "Fosfomycin"],
      secondLine: ["Meropenem", "Colistin"],
      avoid: ["Ciprofloxacin", "Ceftriaxone", "Ampicillin"],
    },
    "Blood / Bacteremia": {
      firstLine: ["Meropenem", "Amikacin"],
      secondLine: ["Colistin + Meropenem"],
      avoid: ["Ciprofloxacin", "Ceftriaxone"],
    },
    "Pneumonia": {
      firstLine: ["Meropenem", "Amikacin"],
      secondLine: ["Colistin"],
      avoid: ["Ceftriaxone", "Ciprofloxacin"],
    },
    "Intra-abdominal": {
      firstLine: ["Meropenem"],
      secondLine: ["Amikacin + Metronidazole"],
      avoid: ["Ciprofloxacin", "Ceftriaxone"],
    },
    "Wound / Skin": {
      firstLine: ["Meropenem", "Amikacin"],
      secondLine: ["Colistin"],
      avoid: ["Ampicillin", "Ceftriaxone"],
    },
    "Meningitis": {
      firstLine: ["Meropenem"],
      secondLine: ["Colistin (intrathecal)"],
      avoid: ["Ceftriaxone", "Ciprofloxacin"],
    },
  },
  "Pseudomonas aeruginosa": {
    "UTI": {
      firstLine: ["Piperacillin-Taz", "Amikacin"],
      secondLine: ["Meropenem", "Colistin"],
      avoid: ["Ceftriaxone", "Ampicillin"],
    },
    "Blood / Bacteremia": {
      firstLine: ["Meropenem", "Piperacillin-Taz"],
      secondLine: ["Colistin"],
      avoid: ["Ceftriaxone", "Ampicillin"],
    },
    "Pneumonia": {
      firstLine: ["Piperacillin-Taz", "Cefepime"],
      secondLine: ["Meropenem", "Colistin"],
      avoid: ["Ceftriaxone", "Ampicillin"],
    },
    "Intra-abdominal": {
      firstLine: ["Piperacillin-Taz", "Meropenem"],
      secondLine: ["Colistin"],
      avoid: ["Ampicillin", "Ceftriaxone"],
    },
    "Wound / Skin": {
      firstLine: ["Piperacillin-Taz", "Cefepime"],
      secondLine: ["Meropenem"],
      avoid: ["Ampicillin"],
    },
    "Meningitis": {
      firstLine: ["Meropenem"],
      secondLine: ["Colistin (intrathecal)"],
      avoid: ["Ceftriaxone", "Ampicillin"],
    },
  },
  "Acinetobacter baumannii": {
    "UTI": {
      firstLine: ["Colistin", "Tigecycline"],
      secondLine: ["Meropenem + Colistin"],
      avoid: ["Ciprofloxacin", "Ceftriaxone", "Ampicillin"],
    },
    "Blood / Bacteremia": {
      firstLine: ["Colistin + Meropenem", "Tigecycline"],
      secondLine: ["Colistin + Rifampicin"],
      avoid: ["Ciprofloxacin", "Ceftriaxone"],
    },
    "Pneumonia": {
      firstLine: ["Colistin + Meropenem"],
      secondLine: ["Tigecycline"],
      avoid: ["Ciprofloxacin", "Ceftriaxone"],
    },
    "Intra-abdominal": {
      firstLine: ["Tigecycline + Colistin"],
      secondLine: ["Meropenem + Colistin"],
      avoid: ["Ceftriaxone", "Ampicillin"],
    },
    "Wound / Skin": {
      firstLine: ["Colistin", "Tigecycline"],
      secondLine: ["Meropenem"],
      avoid: ["Ceftriaxone", "Ciprofloxacin"],
    },
    "Meningitis": {
      firstLine: ["Colistin (intrathecal)"],
      secondLine: ["Polymyxin B"],
      avoid: ["All cephalosporins", "Ciprofloxacin"],
    },
  },
  "Staphylococcus aureus": {
    "UTI": {
      firstLine: ["Vancomycin", "Linezolid"],
      secondLine: ["Daptomycin"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
    "Blood / Bacteremia": {
      firstLine: ["Vancomycin", "Daptomycin"],
      secondLine: ["Linezolid"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
    "Pneumonia": {
      firstLine: ["Linezolid", "Vancomycin"],
      secondLine: ["Daptomycin"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
    "Intra-abdominal": {
      firstLine: ["Vancomycin", "Linezolid"],
      secondLine: ["Daptomycin"],
      avoid: ["Ampicillin"],
    },
    "Wound / Skin": {
      firstLine: ["Vancomycin", "Linezolid"],
      secondLine: ["Tigecycline"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
    "Meningitis": {
      firstLine: ["Vancomycin + Rifampicin"],
      secondLine: ["Linezolid"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
  },
  "Enterococcus faecium": {
    "UTI": {
      firstLine: ["Linezolid", "Daptomycin"],
      secondLine: ["Tigecycline"],
      avoid: ["Vancomycin (if VRE)", "Ampicillin", "Ciprofloxacin"],
    },
    "Blood / Bacteremia": {
      firstLine: ["Daptomycin", "Linezolid"],
      secondLine: ["Tigecycline"],
      avoid: ["Vancomycin (if VRE)", "Ampicillin"],
    },
    "Pneumonia": {
      firstLine: ["Linezolid"],
      secondLine: ["Daptomycin"],
      avoid: ["Ampicillin", "Ciprofloxacin"],
    },
    "Intra-abdominal": {
      firstLine: ["Linezolid", "Tigecycline"],
      secondLine: ["Daptomycin"],
      avoid: ["Ampicillin"],
    },
    "Wound / Skin": {
      firstLine: ["Linezolid", "Daptomycin"],
      secondLine: ["Tigecycline"],
      avoid: ["Ampicillin"],
    },
    "Meningitis": {
      firstLine: ["Linezolid"],
      secondLine: ["Daptomycin"],
      avoid: ["Vancomycin (if VRE)", "Ampicillin"],
    },
  },
};

// Simulated weekly trend data
export const generateTrendData = () => {
  const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
  return {
    "E. coli": weeks.map((w, i) => ({ week: w, resistance: 68 + Math.sin(i) * 4 + Math.random() * 3 })),
    "Klebsiella pneumoniae": weeks.map((w, i) => ({ week: w, resistance: 72 + Math.sin(i + 1) * 5 + Math.random() * 3 })),
    "Pseudomonas aeruginosa": weeks.map((w, i) => ({ week: w, resistance: 58 + Math.cos(i) * 6 + Math.random() * 3 })),
    "Acinetobacter baumannii": weeks.map((w, i) => ({ week: w, resistance: 80 + Math.sin(i + 2) * 3 + Math.random() * 2 })),
    "Staphylococcus aureus": weeks.map((w, i) => ({ week: w, resistance: 45 + Math.cos(i + 1) * 5 + Math.random() * 4 })),
    "Enterococcus faecium": weeks.map((w, i) => ({ week: w, resistance: 52 + Math.sin(i + 3) * 4 + Math.random() * 3 })),
  };
};

export const pathogenCounts = [
  { name: "E. coli", count: 342 },
  { name: "K. pneumoniae", count: 287 },
  { name: "S. aureus", count: 198 },
  { name: "P. aeruginosa", count: 164 },
  { name: "A. baumannii", count: 121 },
  { name: "E. faecium", count: 87 },
];
