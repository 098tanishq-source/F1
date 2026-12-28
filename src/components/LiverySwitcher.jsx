import React, { useEffect } from 'react';
import './LiverySwitcher.css';

export const LIVERIES = [
  {
    id: 'ferrari',
    label: 'Ferrari',
    fullName: 'Scuderia Ferrari',
    accent: '#dc1e2a',
    dark: '#7f1118',
    slash: '#140c0d',
    paper: '#f6f3ef',
    chassis: 'SF-26',
    wordmark: 'FERRARI',
    shortCode: '26',
    tagline: 'Built around low drag, sharper balance, and the new 2026 active aero rules.',
    frontImg: 'hero/ferrari/fe-2.png',
    sideImg: 'hero/ferrari/fe.png',
  },
  {
    id: 'mclaren',
    label: 'McLaren',
    fullName: 'McLaren F1 Team',
    accent: '#ff7a00',
    dark: '#9a4300',
    slash: '#11161f',
    paper: '#f5f4f0',
    chassis: 'MCL40',
    wordmark: 'MCLAREN',
    shortCode: '40',
    tagline: 'Papaya aero work focused on fast corner stability and clean airflow off the front wing.',
    frontImg: 'hero/mac/mac.png',
    sideImg: 'hero/mac/mac-2.png',
  },
  {
    id: 'mercedes',
    label: 'Mercedes',
    fullName: 'Mercedes-AMG Petronas',
    accent: '#00a19b',
    dark: '#0c5956',
    slash: '#0b1214',
    paper: '#f2f5f4',
    chassis: 'W17',
    wordmark: 'MERCEDES',
    shortCode: '17',
    tagline: 'Silver arrows meets the 50/50 hybrid split—half combustion, half electric push.',
    frontImg: 'hero/merc/merc.png',
    sideImg: 'hero/merc/merc-2.png',
  },
  {
    id: 'redbull',
    label: 'Red Bull',
    fullName: 'Oracle Red Bull Racing',
    accent: '#d91a3c',
    dark: '#7d0f23',
    slash: '#0d1730',
    paper: '#f4f4f2',
    chassis: 'RB22',
    wordmark: 'REDBULL',
    shortCode: '22',
    tagline: 'Aggressive floor packaging and sharp turn-in paired with Red Bull Ford power.',
    frontImg: 'hero/redbull/rb-2.png',
    sideImg: 'hero/redbull/rb.png',
  },
];

export default function LiverySwitcher({ activeId, onChange }) {
  useEffect(() => {
    const team = LIVERIES.find((t) => t.id === activeId) || LIVERIES[0];
    const root = document.documentElement;
    root.dataset.livery = team.id;
    root.style.setProperty('--px-accent', team.accent);
    root.style.setProperty('--px-caliper-dark', team.dark);
    root.style.setProperty('--accent', team.accent);
    root.style.setProperty('--hp-accent', team.accent);
    root.style.setProperty('--hp-accent-dark', team.dark);
    root.style.setProperty('--hp-slash', team.slash);
    root.style.setProperty('--hp-paper', team.paper);
  }, [activeId]);

  return (
    <div className="liv-dock" role="group" aria-label="Team livery theme">
      <span className="liv-label">Livery</span>
      {LIVERIES.map((team) => (
        <button
          key={team.id}
          type="button"
          title={team.fullName}
          aria-label={team.fullName}
          aria-pressed={activeId === team.id}
          className={`liv-swatch${activeId === team.id ? ' is-active' : ''}`}
          style={{ backgroundColor: team.accent }}
          onClick={() => onChange(team.id)}
        />
      ))}
    </div>
  );
}