import React, { useState } from 'react';

function CarBlueprint({ spec, color, label }) {
  const is2026 = spec === '2026';
  // Scale: 10 px per 100 mm, centered horizontally at (320, 150), nose right
  const wb = is2026 ? 340 : 360;
  const width = is2026 ? 190 : 200;
  const floorW = is2026 ? 145 : 160;
  const fwW = is2026 ? 180 : 190;
  const fTyreH = is2026 ? 35.5 : 38;
  const rTyreH = is2026 ? 45 : 48;

  const halfWb = wb / 2;
  const frontX = 320 + halfWb;
  const rearX = 320 - halfWb;
  const halfW = width / 2;
  const halfFloor = floorW / 2;

  return (
    <g>
      <text x="320" y="34" textAnchor="middle" fill={color} fontSize="13" fontWeight="600">
        {label}
      </text>
      {/* Floor outline */}
      <rect
        x={rearX + 35}
        y={150 - halfFloor}
        width={wb - 95}
        height={floorW}
        rx="18"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />
      {/* Main fuselage + sidepods */}
      <path
        d={`M ${rearX - 18} ${150 - 20} L ${rearX + 60} ${150 - 44} L ${frontX - 95} ${150 - 46} L ${frontX + 26} ${150 - 12} L ${frontX + 34} 150 L ${frontX + 26} ${150 + 12} L ${frontX - 95} ${150 + 46} L ${rearX + 60} ${150 + 44} L ${rearX - 18} ${150 + 20} Z`}
        fill={color}
        fillOpacity="0.16"
        stroke={color}
        strokeWidth="2"
      />
      {/* Cockpit */}
      <rect x="292" y="137" width="44" height="26" rx="12" fill="var(--bg)" stroke={color} strokeWidth="1.6" />
      {/* Front Wing */}
      <rect
        x={frontX + 18}
        y={150 - fwW / 2}
        width="26"
        height={fwW}
        rx="4"
        fill={color}
        fillOpacity="0.28"
        stroke={color}
        strokeWidth="2"
      />
      {/* Rear Wing */}
      <rect
        x={rearX - 38}
        y={150 - (is2026 ? 50 : 54)}
        width="28"
        height={is2026 ? 100 : 108}
        rx="3"
        fill={color}
        fillOpacity="0.28"
        stroke={color}
        strokeWidth="2"
      />
      {/* Front tyres */}
      <rect x={frontX - 32} y={150 - halfW} width="64" height={fTyreH} rx="6" fill="var(--surface)" stroke={color} strokeWidth="2" />
      <rect x={frontX - 32} y={150 + halfW - fTyreH} width="64" height={fTyreH} rx="6" fill="var(--surface)" stroke={color} strokeWidth="2" />
      {/* Rear tyres */}
      <rect x={rearX - 34} y={150 - halfW} width="68" height={rTyreH} rx="6" fill="var(--surface)" stroke={color} strokeWidth="2" />
      <rect x={rearX - 34} y={150 + halfW - rTyreH} width="68" height={rTyreH} rx="6" fill="var(--surface)" stroke={color} strokeWidth="2" />
      {/* Wheelbase guide */}
      <line x1={rearX} y1="274" x2={frontX} y2="274" stroke={color} strokeWidth="1.2" />
      <text x="320" y="290" textAnchor="middle" fill={color} fontSize="12">
        Wheelbase {is2026 ? '3,400 mm (-200 mm)' : '3,600 mm'} | Min weight {is2026 ? '768 kg target (-30 kg)' : '798 kg'}
      </text>
    </g>
  );
}

export default function RegCompare() {
  const [split, setSplit] = useState(50);

  return (
    <section className="reg-compare-band">
      <div className="section-wrap">
        <h2 className="section-title">2022–2025 vs 2026 footprint</h2>
        <p className="section-sub">
          Drag the divider to compare the shorter, narrower 2026 chassis (1,900 mm wide, 150 mm narrower floor) directly over the outgoing ground-effect car.
        </p>

        <div className="reg-compare-stage">
          <svg viewBox="0 0 640 306" className="reg-svg" aria-label="2022 to 2025 vs 2026 F1 car top-view blueprint comparison">
            <defs>
              <clipPath id="reg-clip-left">
                <rect x="0" y="0" width={(split / 100) * 640} height="306" />
              </clipPath>
              <clipPath id="reg-clip-right">
                <rect x={(split / 100) * 640} y="0" width={640 - (split / 100) * 640} height="306" />
              </clipPath>
            </defs>

            {/* Centerline grid */}
            <line x1="20" y1="150" x2="620" y2="150" stroke="var(--border)" strokeDasharray="4 6" />
            <g clipPath="url(#reg-clip-left)">
              <CarBlueprint spec="2025" color="var(--text-muted)" label="2022–2025 ground effect" />
            </g>
            <g clipPath="url(#reg-clip-right)">
              <CarBlueprint spec="2026" color="var(--accent)" label="2026 active aero" />
            </g>

            {/* Split line handle */}
            <line
              x1={(split / 100) * 640}
              y1="14"
              x2={(split / 100) * 640}
              y2="294"
              stroke="var(--text-primary)"
              strokeWidth="1.5"
            />
          </svg>

          <input
            type="range"
            min="10"
            max="90"
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Drag comparison split between 2022-2025 and 2026 cars"
            className="reg-overlay-range"
          />
        </div>

        <div className="reg-spec-row">
          <div>
            <span className="telemetry-label">Width</span>
            <span className="telemetry-value tabular">2,000 mm to 1,900 mm</span>
          </div>
          <div>
            <span className="telemetry-label">Floor width</span>
            <span className="telemetry-value tabular">-150 mm</span>
          </div>
          <div>
            <span className="telemetry-label">Tyres (18 in)</span>
            <span className="telemetry-value tabular">Front -25 mm / Rear -30 mm</span>
          </div>
          <div>
            <span className="telemetry-label">Min weight</span>
            <span className="telemetry-value tabular">768 kg target (~770 kg summary)</span>
          </div>
        </div>
      </div>
    </section>
  );
}