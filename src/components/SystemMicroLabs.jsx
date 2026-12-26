import React, { useEffect, useState } from 'react';
import FlipText from './FlipText.jsx';

const COMPOUND_DATA = {
  soft: { label: 'Soft', peak: 1.0, deg: 0.025, cliff: 8, cliffRate: 0.068, warmup: 0.08, colorVar: 'var(--accent)' },
  medium: { label: 'Medium', peak: 0.92, deg: 0.013, cliff: 15, cliffRate: 0.042, warmup: 0.14, colorVar: 'var(--accent-amber)' },
  hard: { label: 'Hard', peak: 0.85, deg: 0.007, cliff: 23, cliffRate: 0.022, warmup: 0.22, colorVar: 'var(--text-primary)' },
};

function gripAtLap(compound, lap) {
  const c = COMPOUND_DATA[compound];
  const warm = lap <= 2 ? (2 - lap + 1) * c.warmup * 0.45 : 0;
  const wear = (lap - 1) * c.deg;
  const over = Math.max(0, lap - c.cliff);
  const cliffDrop = over ** 1.35 * c.cliffRate;
  return Math.max(0.28, Math.min(1, c.peak - warm - wear - cliffDrop));
}

function FrontWingLab() {
  const [straightMode, setStraightMode] = useState(false);
  const dfPct = straightMode ? 48 : 100;
  const dragPct = straightMode ? 46 : 100;

  return (
    <div className="micro-lab">
      <div className="micro-controls">
        <div className="seg-group" role="tablist" aria-label="2026 active aero mode">
          <button
            type="button"
            role="tab"
            aria-selected={!straightMode}
            onClick={() => setStraightMode(false)}
            className={`seg-btn${!straightMode ? ' is-active' : ''}`}
          >
            Corner Mode
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={straightMode}
            onClick={() => setStraightMode(true)}
            className={`seg-btn${straightMode ? ' is-active' : ''}`}
          >
            Straight Mode
          </button>
        </div>
        <span className="micro-readout tabular">
          Drag {dragPct}% | Downforce {dfPct}%
        </span>
      </div>

      <svg viewBox="0 0 420 120" className="micro-svg" aria-label="Dual active aero wing angles">
        <line x1="16" y1="100" x2="404" y2="100" stroke="var(--border-strong)" strokeWidth="2" />
        {/* Airflow paths */}
        {[28, 48, 68].map((y, idx) => (
          <path
            key={y}
            d={
              straightMode
                ? `M 16 ${y} L 404 ${y}`
                : `M 16 ${y} C 110 ${y - 4}, 210 ${y - 12 - idx * 3}, 404 ${y - 16}`
            }
            fill="none"
            stroke={straightMode ? 'var(--accent-ok)' : 'var(--accent-cool)'}
            strokeWidth="1.6"
            opacity="0.7"
            className="micro-flow"
          />
        ))}
        {/* Simplified car body */}
        <path
          d="M 96 76 L 160 72 L 195 52 L 245 52 L 275 72 L 332 82 L 332 92 L 92 92 Z"
          fill="var(--text-primary)"
          opacity="0.9"
        />
        <circle cx="132" cy="86" r="14" fill="var(--frame-bg)" stroke="var(--text-muted)" strokeWidth="2.5" />
        <circle cx="290" cy="86" r="13" fill="var(--frame-bg)" stroke="var(--text-muted)" strokeWidth="2.5" />
        {/* Rear active wing */}
        <g
          className="wing-flap"
          style={{
            transformOrigin: '104px 52px',
            transform: `rotate(${straightMode ? -2 : -26}deg)`,
          }}
        >
          <rect x="88" y="48" width="32" height="7" fill={straightMode ? 'var(--accent-ok)' : 'var(--accent)'} />
        </g>
        {/* Front active wing */}
        <g
          className="wing-flap"
          style={{
            transformOrigin: '332px 84px',
            transform: `rotate(${straightMode ? -2 : -24}deg)`,
          }}
        >
          <rect x="318" y="81" width="34" height="6" fill={straightMode ? 'var(--accent-ok)' : 'var(--accent)'} />
        </g>
      </svg>
    </div>
  );
}

function RearWingLab() {
  const [gap, setGap] = useState(0.8);
  const inWindow = gap <= 1.0;

  return (
    <div className="micro-lab">
      <div className="micro-controls">
        <label className="micro-slider-label">
          <span>Gap to car ahead</span>
          <span className={`tabular ${inWindow ? 'is-green' : 'is-red'}`}>
            {gap.toFixed(1)} s {inWindow ? 'Within 1s window' : 'Outside window'}
          </span>
        </label>
        <input
          type="range"
          min="0.2"
          max="2.5"
          step="0.1"
          value={gap}
          onChange={(e) => setGap(Number(e.target.value))}
          className="atelier-slider"
        />
      </div>

      <div className="compare-pair">
        <div className={`compare-chip${inWindow ? ' is-ok' : ''}`}>
          <span className="compare-chip-title">2011 to 2025 DRS</span>
          <span className="compare-chip-val">
            {inWindow ? 'Rear flap opens in zone' : 'Flap stays closed'}
          </span>
        </div>
        <div className={`compare-chip${inWindow ? ' is-ok' : ''}`}>
          <span className="compare-chip-title">2026 Overtake Mode</span>
          <span className="compare-chip-val">
            {inWindow ? '350 kW held to 337 km/h' : 'Standard 290 km/h taper'}
          </span>
        </div>
      </div>
    </div>
  );
}

function FloorLab({ rideHeight, onChangeRideHeight }) {
  const isPorpoising = rideHeight < 14;
  const suction = Math.round(((60 - rideHeight) / 54) * 100);

  return (
    <div className="micro-lab">
      <div className="micro-controls">
        <label className="micro-slider-label">
          <span>Floor clearance</span>
          <span className={`tabular ${isPorpoising ? 'is-red' : 'is-blue'}`}>
            {rideHeight} mm ({isPorpoising ? 'Stall / bounce' : `Suction ${suction}%`})
          </span>
        </label>
        <input
          type="range"
          min="6"
          max="55"
          value={rideHeight}
          onChange={(e) => onChangeRideHeight(Number(e.target.value))}
          className="atelier-slider"
        />
      </div>

      <svg viewBox="0 0 420 112" className="micro-svg" aria-label="Venturi floor throat height">
        <rect x="0" y="96" width="420" height="4" fill="var(--border-strong)" />
        {/* Underbody throat */}
        <path
          d={`M 60 ${50 - rideHeight * 0.45} L 150 ${72 - rideHeight * 0.45} L 265 ${72 - rideHeight * 0.45} L 360 ${44 - rideHeight * 0.45} L 360 ${30 - rideHeight * 0.4} L 60 ${30 - rideHeight * 0.4} Z`}
          fill="var(--text-primary)"
          opacity="0.92"
        />
        {/* Pressure zone under floor */}
        <rect
          x="130"
          y={72 - rideHeight * 0.45}
          width="155"
          height={Math.max(4, 96 - (72 - rideHeight * 0.45))}
          fill={isPorpoising ? 'var(--accent)' : 'var(--accent-cool)'}
          opacity={isPorpoising ? 0.55 : 0.25 + (suction / 100) * 0.35}
        />
      </svg>
    </div>
  );
}

function PowerUnitLab() {
  const [mode, setMode] = useState('balanced'); // recharge | balanced | boost | overtake
  const [speed, setSpeed] = useState(305);
  const [battery, setBattery] = useState(64); // % of 4 MJ usable window

  useEffect(() => {
    const id = setInterval(() => {
      setBattery((prev) => {
        if (mode === 'recharge') return Math.min(100, prev + 3);
        if (mode === 'balanced') return Math.max(15, Math.min(92, prev + (speed < 200 ? 1.5 : -0.8)));
        if (mode === 'boost') return Math.max(0, prev - 3.6);
        return Math.max(0, prev - 4.4);
      });
    }, 240);
    return () => clearInterval(id);
  }, [mode, speed]);

  const iceKw = mode === 'recharge' ? 280 : 400;
  const standardMguk =
    speed <= 290 ? 350 : speed >= 355 ? 0 : Math.round(350 * (1 - (speed - 290) / (355 - 290)));
  const overtakeMguk =
    speed <= 337 ? 350 : speed >= 355 ? 0 : Math.round(350 * (1 - (speed - 337) / (355 - 337)));

  const clipped = (mode === 'boost' || mode === 'overtake') && battery <= 1;
  const mgukKw =
    mode === 'recharge'
      ? -250
      : clipped
        ? 0
        : mode === 'overtake'
          ? overtakeMguk
          : mode === 'boost'
            ? Math.min(350, standardMguk + 85)
            : standardMguk;

  const netKw = iceKw + Math.max(0, mgukKw);
  const xForSpeed = (s) => 28 + ((s - 100) / (355 - 100)) * 372;
  const yForKw = (k) => 94 - (k / 350) * 72;

  return (
    <div className="micro-lab">
      <div className="micro-controls">
        <div className="seg-group" role="tablist" aria-label="2026 ERS mode">
          {[
            { id: 'recharge', label: 'Recharge' },
            { id: 'balanced', label: 'Balanced' },
            { id: 'boost', label: 'Boost' },
            { id: 'overtake', label: 'Overtake' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`seg-btn${mode === m.id ? ' is-active' : ''}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className={`micro-readout tabular${clipped ? ' is-red' : ''}`}>
          {clipped ? 'Clipping (battery empty)' : `${netKw} kW (${Math.round(battery)}% of 4 MJ)`}
        </span>
      </div>

      <label className="micro-slider-label micro-mt">
        <span>Track speed</span>
        <span className="tabular">{speed} km/h | ICE {iceKw} kW | MGU-K {mgukKw} kW</span>
      </label>
      <input
        type="range"
        min="100"
        max="355"
        value={speed}
        onChange={(e) => setSpeed(Number(e.target.value))}
        className="atelier-slider"
      />

      <svg viewBox="0 0 420 112" className="micro-svg" aria-label="2026 MGU-K power taper curve">
        <line x1="28" y1="94" x2="400" y2="94" stroke="var(--border-strong)" strokeWidth="1" />
        <line x1="28" y1="22" x2="28" y2="94" stroke="var(--border-strong)" strokeWidth="1" />
        {/* Standard taper: 350kW to 290 km/h, 0kW at 355 km/h */}
        <polyline
          points={`${xForSpeed(100)},${yForKw(350)} ${xForSpeed(290)},${yForKw(350)} ${xForSpeed(355)},${yForKw(0)}`}
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="2"
        />
        {/* Overtake Mode taper: 350kW to 337 km/h, 0kW at 355 km/h */}
        <polyline
          points={`${xForSpeed(290)},${yForKw(350)} ${xForSpeed(337)},${yForKw(350)} ${xForSpeed(355)},${yForKw(0)}`}
          fill="none"
          stroke="var(--accent-ok)"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <line
          x1={xForSpeed(speed)}
          y1="20"
          x2={xForSpeed(speed)}
          y2="94"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <circle
          cx={xForSpeed(speed)}
          cy={yForKw(Math.max(0, mgukKw))}
          r="5"
          fill={clipped ? 'var(--accent)' : 'var(--accent-ok)'}
        />
        <text x="32" y="16" fill="var(--text-muted)" fontSize="10">350 kW</text>
        <text x={xForSpeed(282)} y="108" fill="var(--text-muted)" fontSize="10">290</text>
        <text x={xForSpeed(329)} y="108" fill="var(--accent-ok)" fontSize="10">337</text>
        <text x={xForSpeed(344)} y="108" fill="var(--text-muted)" fontSize="10">355</text>
      </svg>
    </div>
  );
}

function TyresLab({ compound, onChangeCompound }) {
  const [lap, setLap] = useState(6);
  const currentGrip = Math.round(gripAtLap(compound, lap) * 100);

  const buildPath = (comp) =>
    Array.from({ length: 26 }, (_, i) => {
      const l = i + 1;
      const x = 22 + (i / 25) * 380;
      const y = 96 - gripAtLap(comp, l) * 76;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');

  const cursorX = 22 + ((lap - 1) / 25) * 380;
  const cursorY = 96 - gripAtLap(compound, lap) * 76;

  return (
    <div className="micro-lab">
      <div className="micro-controls">
        <div className="seg-group" role="tablist" aria-label="Tyre compound">
          {['soft', 'medium', 'hard'].map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={compound === c}
              onClick={() => onChangeCompound(c)}
              className={`seg-btn${compound === c ? ' is-active' : ''}`}
            >
              {COMPOUND_DATA[c].label}
            </button>
          ))}
        </div>
        <span className="micro-readout tabular">
          Lap {lap} grip {currentGrip}% (synced)
        </span>
      </div>

      <input
        type="range"
        min="1"
        max="26"
        value={lap}
        onChange={(e) => setLap(Number(e.target.value))}
        className="atelier-slider micro-mt"
      />

      <svg viewBox="0 0 420 112" className="micro-svg" aria-label="Simulated tyre grip vs lap curve">
        <line x1="22" y1="96" x2="402" y2="96" stroke="var(--border-strong)" strokeWidth="1" />
        {['soft', 'medium', 'hard'].map((c) => (
          <path
            key={c}
            d={buildPath(c)}
            fill="none"
            stroke={COMPOUND_DATA[c].colorVar}
            strokeWidth={compound === c ? 2.5 : 1.2}
            opacity={compound === c ? 1 : 0.28}
          />
        ))}
        <line x1={cursorX} y1="16" x2={cursorX} y2="96" stroke="var(--border-strong)" strokeDasharray="3 3" />
        <circle cx={cursorX} cy={cursorY} r="5" fill={COMPOUND_DATA[compound].colorVar} />
        <text x="22" y="109" fill="var(--text-muted)" fontSize="10">Lap 1</text>
        <text x="372" y="109" fill="var(--text-muted)" fontSize="10">Lap 26</text>
      </svg>
    </div>
  );
}

function MonocoqueLab() {
  const [speedKmh, setSpeedKmh] = useState(180);
  const [hitKey, setHitKey] = useState(0);

  const v = speedKmh / 3.6;
  const g = 9.81;
  // Constant-deceleration classroom model: a = v^2 / (2d)
  const rigidDist = 0.08;
  const cellDist = 0.85;
  const rigidG = Math.round((v * v) / (2 * rigidDist * g));
  const cellG = Math.round((v * v) / (2 * cellDist * g));
  const cellMs = Math.round(((2 * cellDist) / v) * 1000);

  return (
    <div className="micro-lab">
      <div className="micro-controls">
        <label className="micro-slider-label">
          <span>Impact speed</span>
          <span className="tabular">{speedKmh} km/h | {cellMs} ms stop</span>
        </label>
        <button
          type="button"
          className="btn-glow micro-sim-btn"
          onClick={() => setHitKey((k) => k + 1)}
        >
          <span className="btn-face-clip">
            <FlipText>Test impact</FlipText>
          </span>
        </button>
      </div>

      <input
        type="range"
        min="50"
        max="300"
        step="10"
        value={speedKmh}
        onChange={(e) => setSpeedKmh(Number(e.target.value))}
        className="atelier-slider micro-mt"
      />

      <div key={hitKey} className="impact-bars">
        <div className="impact-row">
          <span className="impact-label">Rigid stop (0.08 m)</span>
          <div className="impact-track">
            <div
              className="impact-fill is-rigid"
              style={{ transform: `scaleX(${Math.min(1, rigidG / 450)})` }}
            />
          </div>
          <span className="impact-val tabular is-red">{rigidG} G</span>
        </div>
        <div className="impact-row">
          <span className="impact-label">Carbon nose cone (0.85 m)</span>
          <div className="impact-track">
            <div
              className="impact-fill is-cell"
              style={{ transform: `scaleX(${Math.min(1, cellG / 450)})` }}
            />
          </div>
          <span className="impact-val tabular is-green">{cellG} G</span>
        </div>
        <p className="micro-footnote">
          Modeled constant deceleration; real F1 seat loads drop further with HANS, belts, and track barriers.
        </p>
      </div>
    </div>
  );
}

export default function SystemMicroLabs({ subId, setup, onChangeSetup }) {
  if (subId === 'front-wing') return <FrontWingLab />;
  if (subId === 'rear-wing') return <RearWingLab />;
  if (subId === 'floor') {
    return (
      <FloorLab
        rideHeight={setup.rideHeight}
        onChangeRideHeight={(val) => onChangeSetup({ rideHeight: val })}
      />
    );
  }
  if (subId === 'power-unit') return <PowerUnitLab />;
  if (subId === 'tires') {
    return (
      <TyresLab
        compound={setup.compound}
        onChangeCompound={(val) => onChangeSetup({ compound: val })}
      />
    );
  }
  return <MonocoqueLab />;
}