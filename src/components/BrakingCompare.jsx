import React, { useState } from 'react';
import './BrakingCompare.css';

const G = 9.81;
const STREET_G = 1.0;
const F1_G = 5.0;
const MAX_SPEED = 320;
const MAX_DIST = ((MAX_SPEED / 3.6) ** 2) / (2 * STREET_G * G);

export default function BrakingCompare() {
  const [speed, setSpeed] = useState(240);

  const v = speed / 3.6;
  const streetDist = (v * v) / (2 * STREET_G * G);
  const f1Dist = (v * v) / (2 * F1_G * G);
  const streetTime = v / (STREET_G * G);
  const f1Time = v / (F1_G * G);

  const streetPct = Math.min(100, (streetDist / MAX_DIST) * 100);
  const f1Pct = Math.min(100, (f1Dist / MAX_DIST) * 100);

  return (
    <section id="braking" className="section-wrap">
      <div className="brk-head">
        <div>
          <h2 className="section-title">Braking distance</h2>
          <p className="section-sub">
            Slide the speed to compare a normal road car (~1G) against an F1 car (~5G).
          </p>
        </div>
        <div className="brk-speed-readout tabular">{speed} km/h</div>
      </div>

      <div className="brk-slider-row">
        <div className="brk-slider-label tabular">
          <span>100 km/h</span>
          <span>210 km/h</span>
          <span>320 km/h</span>
        </div>
        <input
          type="range"
          min={100}
          max={MAX_SPEED}
          step={5}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          aria-label="Braking speed in km/h"
          className="brk-slider"
        />
      </div>

      <div className="brk-card">
        <div>
          <div className="brk-lane-top">
            <span className="brk-lane-name">Street car (~1G)</span>
            <span className="brk-lane-meta tabular">
              {streetDist.toFixed(1)} m · {streetTime.toFixed(2)} s
            </span>
          </div>
          <div className="brk-track">
            <div className="brk-bar brk-bar-street" style={{ width: `${streetPct}%` }} />
          </div>
        </div>

        <div>
          <div className="brk-lane-top">
            <span className="brk-lane-name">F1 car (~5G)</span>
            <span className="brk-lane-meta tabular">
              {f1Dist.toFixed(1)} m · {f1Time.toFixed(2)} s
            </span>
          </div>
          <div className="brk-track">
            <div className="brk-bar brk-bar-f1" style={{ width: `${f1Pct}%` }} />
          </div>
        </div>
      </div>

      <p className="brk-note">
        Rough straight-line dry estimates ignoring reaction time. Real F1 braking peaks even higher at top speed because of downforce.
      </p>
    </section>
  );
}