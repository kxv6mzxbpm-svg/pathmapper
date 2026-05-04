import { useState, useCallback } from 'react';
import { baseResistanceData } from '../data/amrData';

// Blend local culture data 60/40 with base ICMR data
export function useCultureStore() {
  const [cultureEntries, setCultureEntries] = useState([]);

  const addEntry = useCallback((entry) => {
    setCultureEntries(prev => [...prev, { ...entry, id: Date.now(), date: new Date().toISOString() }]);
  }, []);

  const getBlendedResistance = useCallback((pathogen, antibiotic) => {
    const base = baseResistanceData[pathogen]?.[antibiotic];
    
    // Find matching local entries
    const localEntries = cultureEntries.filter(
      e => e.pathogen === pathogen && e.results[antibiotic] !== undefined
    );

    if (localEntries.length === 0) return base;
    if (base === null) return null;

    // Calculate local resistance rate
    const resistant = localEntries.filter(e => e.results[antibiotic] === 'R').length;
    const localRate = (resistant / localEntries.length) * 100;

    // Blend: 60% local, 40% ICMR base (once we have enough data)
    const weight = Math.min(localEntries.length / 10, 0.6);
    return Math.round(localRate * weight + base * (1 - weight));
  }, [cultureEntries]);

  return { cultureEntries, addEntry, getBlendedResistance };
}
