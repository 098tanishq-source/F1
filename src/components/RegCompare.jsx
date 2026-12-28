import React, { useRef, useState } from 'react';
import { useSmartCutout } from '../utils/cutout.js';
import './RegCompare.css';

const BASE = import.meta.env.BASE_URL;
const IMG_2024 = `${BASE}models/rb-24.jpg`;
const IMG_2026 = `${BASE}models/rb-26.jpg`;

const REG_SPECS = [
  {
    category: 'Wheelbase',
    oldVal: '3,600 mm max',
    newVal: '3,400 mm max (−200 mm)',
    detail: 'Shorter car turns in quicker around tight corners.',
  },
  {
    category: 'Overall width',
    oldVal: '2,000 mm',
    newVal: '1,900 mm (−100 mm)',
    detail: 'Slightly narrower footprint makes side-by-side racing easier.',
  },
  {
    category: 'Floor & aero',
    oldVal: 'Venturi tunnels (ground effect)',
    newVal: 'Simplified floor (−150 mm)',
    detail: 'Less downforce and a cleaner wake for the car behind.',
  },
  {
    category: 'Active aero',
    oldVal: 'DRS (rear wing only)',
    newVal: 'Corner Mode / Straight Mode',
    detail: 'Front and rear wings both flatten on straights to cut drag.',
  },
  {
    category: 'Power unit',
    oldVal: 'ICE + MGU-H + 120 kW MGU-K',
    newVal: '~50/50 split (350 kW MGU-K)',
    detail: 'No more MGU-H. Runs on sustainable fuel with way more electric power.',
  },
  {
    category: 'Tyres & weight',
    oldVal: '18 in · ~798 kg min',
    newVal: '18 in · 768 kg target (−30 kg)',
    detail: 'Narrower tyres and a 30 kg lighter minimum weight.',
  },
];

const FIA_GLOSSARY = [
  {
    term: 'Straight Mode',
    desc: 'Both wings open flat on straights to drop drag—even without a car ahead.',
  },
  {
    term: 'Corner Mode',
    desc: 'Wings stay closed for max grip during braking and cornering.',
  },
  {
    term: 'Overtake Mode',
    desc: 'Replaces DRS. Stay within 1.0 s to unlock extra battery power for a pass.',
  },
  {
    term: 'Boost Mode & Recharge',
    desc: 'Push-to-pass electric dump anywhere on the lap, charged back under braking.',
  },
];

export default function RegCompare() {
  const stageRef = useRef(null);
  const draggingRef = useRef(false);
  const [split, setSplit] = useState(50);

  const img24 = useSmartCutout(IMG_2024, { rotateHorizontal: true, crop: true, maxDim: 1000 });
  const img26 = useSmartCutout(IMG_2026, { rotateHorizontal: true, crop: true, maxDim: 1000 });

  const updateSplitFromClientX = (clientX) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') setSplit((s) => Math.max(4, s - 4));
    if (e.key === 'ArrowRight') setSplit((s) => Math.min(96, s + 4));
  };

  return (
    <section id="eras" className="section-wrap">
      <div className="rc-head">
        <div>
          <h2 className="section-title rc-title">2024 vs 2026 FIA Footprint</h2>
          <p className="section-sub rc-sub">
            Drag the slider to compare the smaller 2026 car (3,400 mm wheelbase, 1,900 mm wide) over the 2024 chassis.
          </p>
        </div>

        <div className="seg-group" role="group" aria-label="Quick compare positions">
          <button type="button" className={`seg-btn${split >= 85 ? ' is-active' : ''}`} onClick={() => setSplit(92)}>
            2024
          </button>
          <button type="button" className={`seg-btn${split > 40 && split < 60 ? ' is-active' : ''}`} onClick={() => setSplit(50)}>
            50 / 50
          </button>
          <button type="button" className={`seg-btn${split <= 15 ? ' is-active' : ''}`} onClick={() => setSplit(8)}>
            2026
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        role="slider"
        tabIndex={0}
        aria-label="Compare 2024 and 2026 F1 cars"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(split)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="rc-stage"
      >
        <div aria-hidden="true" className="rc-grid" />
        <div aria-hidden="true" className="rc-centerline" />

        <div className="rc-layer">
          {img26 && (
            <img
              src={img26}
              alt="2026 Red Bull F1 car top view"
              draggable="false"
              className="rc-car-img rc-car-2026"
            />
          )}
        </div>

        <div className="rc-layer rc-layer-old" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          {img24 && (
            <img
              src={img24}
              alt="2024 Red Bull F1 car top view"
              draggable="false"
              className="rc-car-img"
            />
          )}
        </div>

        <div className="rc-badge rc-badge-left">2022–2025 · Ground effect (DRS)</div>
        <div className="rc-badge rc-badge-right">2026 · Active Aero &amp; 50/50 Hybrid</div>

        <div className="rc-dim rc-dim-left">Wheelbase 3,600 mm · Width 2,000 mm</div>
        <div className="rc-dim rc-dim-right">Wheelbase 3,400 mm · Min weight 768 kg (−30 kg)</div>

        <div aria-hidden="true" className="rc-divider" style={{ left: `${split}%` }}>
          <div className="rc-handle">↔</div>
        </div>
      </div>

      <div className="rc-specs-grid">
        {REG_SPECS.map((item) => (
          <div key={item.category} className="rc-spec-card">
            <div className="rc-spec-cat">{item.category}</div>
            <div className="rc-spec-old">
              <span className="rc-spec-old-label">2024:</span> {item.oldVal}
            </div>
            <div className="rc-spec-new">
              <span className="rc-spec-new-label">2026:</span> {item.newVal}
            </div>
            <p className="rc-spec-detail">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="rc-glossary">
        {FIA_GLOSSARY.map((g) => (
          <div key={g.term}>
            <div className="rc-term">{g.term}</div>
            <p className="rc-term-desc">{g.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}