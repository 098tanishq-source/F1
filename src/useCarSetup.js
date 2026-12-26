import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'f1-atelier-setup-v1';

const DEFAULT_SETUP = {
  wingAngle: 55, // 10..100
  rideHeight: 28, // 6..55 mm
  aeroRule: 'active2026', // 'drs' | 'active2026'
  compound: 'medium', // 'soft' | 'medium' | 'hard'
  solved: {
    monza: false,
    monaco: false,
    blindTelemetry: false,
    pitWallWin: false,
  },
};

function readInitialSetup() {
  // Fallback safely when localStorage is blocked (e.g., strict private mode).
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETUP;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETUP,
      ...parsed,
      solved: {
        ...DEFAULT_SETUP.solved,
        ...(parsed?.solved || {}),
      },
    };
  } catch (err) {
    console.warn('Setup persistence unavailable:', err);
    return DEFAULT_SETUP;
  }
}

export function useCarSetup() {
  const [setup, setSetup] = useState(readInitialSetup);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
    } catch (err) {
      console.warn('Could not persist car setup:', err);
    }
  }, [setup]);

  const updateSetup = useCallback((patch) => {
    setSetup((prev) => ({ ...prev, ...patch }));
  }, []);

  const markSolved = useCallback((key) => {
    setSetup((prev) => {
      if (prev.solved[key]) return prev;
      return {
        ...prev,
        solved: { ...prev.solved, [key]: true },
      };
    });
  }, []);

  return { setup, updateSetup, markSolved };
}