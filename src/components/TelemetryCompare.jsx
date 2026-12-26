import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import FlipText from './FlipText.jsx';

const TOTAL_DIST = 260;
const STEP_M = 2;
const PLOT_LEFT = 42;
const PLOT_RIGHT = 612;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
const PLOT_TOP = 26;
const PLOT_BOTTOM = 148;
const PLOT_H = PLOT_BOTTOM - PLOT_TOP;
const V_MIN = 55;
const V_MAX = 320;

const DRIVER_SPECS = [
  {
    id: 'hamilton',
    name: 'Lewis Hamilton',
    short: 'Hamilton',
    topKmh: 299,
    brakeStart: 46,
    apexM: 178,
    apexKmh: 79,
    throttleM: 200,
    exitKmh: 186,
    blip: false,
    note: 'Smooth trail-braking deeper into the apex lets Hamilton carry higher minimum corner speed.',
  },
  {
    id: 'verstappen',
    name: 'Max Verstappen',
    short: 'Verstappen',
    topKmh: 299,
    brakeStart: 42,
    apexM: 176,
    apexKmh: 77,
    throttleM: 202,
    exitKmh: 185,
    blip: false,
    note: 'Slightly earlier initial brake hit sets up a rotated nose and quick exit surge.',
  },
  {
    id: 'schumacher',
    name: 'Michael Schumacher',
    short: 'Schumacher',
    topKmh: 298,
    brakeStart: 48,
    apexM: 177,
    apexKmh: 79,
    throttleM: 199,
    exitKmh: 187,
    blip: false,
    note: 'Late hard braking and sharp V-shaped rotation get the car pointed straight early.',
  },
  {
    id: 'senna',
    name: 'Ayrton Senna',
    short: 'Senna',
    topKmh: 296,
    brakeStart: 44,
    apexM: 175,
    apexKmh: 76,
    throttleM: 198,
    exitKmh: 182,
    blip: true,
    note: 'Distinct mid-corner throttle blips keep the 1988 turbo spooled before full exit gas.',
  },
  {
    id: 'vettel',
    name: 'Sebastian Vettel',
    short: 'Vettel',
    topKmh: 297,
    brakeStart: 45,
    apexM: 179,
    apexKmh: 78,
    throttleM: 200,
    exitKmh: 184,
    blip: false,
    note: 'Clean single braking pulse built around high-downforce rear stability.',
  },
  {
    id: 'raikkonen',
    name: 'Kimi Räikkönen',
    short: 'Räikkönen',
    topKmh: 296,
    brakeStart: 43,
    apexM: 177,
    apexKmh: 77,
    throttleM: 203,
    exitKmh: 183,
    blip: false,
    note: 'Gentle steering input with gradual braking release keeps tyres calm across the apex.',
  },
];

function xForDist(d) {
  return PLOT_LEFT + (d / TOTAL_DIST) * PLOT_W;
}

function yForSpeed(v) {
  const frac = (v - V_MIN) / (V_MAX - V_MIN);
  return PLOT_BOTTOM - frac * PLOT_H;
}

function computeProfile(spec) {
  const pts = [];
  let brakeEnd = spec.apexM;
  let foundCoast = false;

  for (let d = 0; d <= TOTAL_DIST; d += STEP_M) {
    let v = spec.topKmh;
    let phase = 'throttle';

    if (d <= spec.brakeStart) {
      v = spec.topKmh;
      phase = 'throttle';
    } else if (d <= spec.apexM) {
      const u = (d - spec.brakeStart) / (spec.apexM - spec.brakeStart);
      v = spec.apexKmh + (spec.topKmh - spec.apexKmh) * (1 - u) ** 1.48;
      phase = u < 0.72 ? 'brake' : 'coast';
      if (!foundCoast && phase === 'coast') {
        brakeEnd = d;
        foundCoast = true;
      }
      if (spec.blip && u > 0.55 && u < 0.9) {
        v += 3.2 * Math.sin(((u - 0.55) / 0.35) * Math.PI * 4);
      }
    } else if (d <= spec.throttleM) {
      const u = (d - spec.apexM) / (spec.throttleM - spec.apexM);
      v = spec.apexKmh + 13 * u ** 1.1;
      phase = 'coast';
    } else {
      const u = (d - spec.throttleM) / (TOTAL_DIST - spec.throttleM);
      v = spec.apexKmh + 13 + (spec.exitKmh - (spec.apexKmh + 13)) * u ** 0.76;
      phase = 'throttle';
    }

    pts.push({ d, v, phase, t: 0 });
  }

  // Trapezoidal time integration: t += ds / (v_avg_ms)
  for (let i = 1; i < pts.length; i += 1) {
    const vAvgMs = ((pts[i - 1].v + pts[i].v) * 0.5) / 3.6;
    pts[i].t = pts[i - 1].t + STEP_M / vAvgMs;
  }

  let minPt = pts[0];
  for (let i = 1; i < pts.length; i += 1) {
    if (pts[i].v < minPt.v) minPt = pts[i];
  }

  const path = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xForDist(p.d).toFixed(1)} ${yForSpeed(p.v).toFixed(1)}`)
    .join(' ');

  return {
    spec,
    pts,
    path,
    minPt,
    brakeStart: spec.brakeStart,
    brakeEnd,
    throttleStart: spec.throttleM,
    totalTime: pts[pts.length - 1].t,
  };
}

function sampleAt(profile, frac) {
  const f = Math.max(0, Math.min(1, frac));
  const pos = f * (profile.pts.length - 1);
  const idx = Math.min(profile.pts.length - 2, Math.floor(pos));
  const rem = pos - idx;
  const a = profile.pts[idx];
  const b = profile.pts[idx + 1];
  return {
    d: a.d + (b.d - a.d) * rem,
    v: a.v + (b.v - a.v) * rem,
    t: a.t + (b.t - a.t) * rem,
  };
}

export default function TelemetryCompare({ onBlindSolved }) {
  const rawClipId = useId();
  const clipId = `tel-clip-${rawClipId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const [driverAId, setDriverAId] = useState('hamilton');
  const [driverBId, setDriverBId] = useState('verstappen');
  const [playing, setPlaying] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [guessId, setGuessId] = useState(null);

  const profA = useMemo(
    () => computeProfile(DRIVER_SPECS.find((d) => d.id === driverAId) || DRIVER_SPECS[0]),
    [driverAId]
  );
  const profB = useMemo(
    () => computeProfile(DRIVER_SPECS.find((d) => d.id === driverBId) || DRIVER_SPECS[1]),
    [driverBId]
  );

  const faster = profA.totalTime <= profB.totalTime ? profA : profB;
  const totalDelta = Math.abs(profA.totalTime - profB.totalTime);
  const apexCallout = profA.minPt.v <= profB.minPt.v ? profA.minPt : profB.minPt;
  const maxEntry = Math.max(profA.spec.topKmh, profB.spec.topKmh);

  // Direct DOM refs so Play runs at 60fps with ZERO React re-renders per frame!
  const fracRef = useRef(1);
  const rafRef = useRef(null);
  const clipRectRef = useRef(null);
  const playheadRef = useRef(null);
  const dotARef = useRef(null);
  const dotBRef = useRef(null);
  const sliderRef = useRef(null);
  const topSpeedValRef = useRef(null);
  const speedARef = useRef(null);
  const speedBRef = useRef(null);
  const distRef = useRef(null);
  const liveDeltaRef = useRef(null);

  const paintFrame = useCallback(
    (frac) => {
      const f = Math.max(0, Math.min(1, frac));
      fracRef.current = f;
      const sA = sampleAt(profA, f);
      const sB = sampleAt(profB, f);
      const x = xForDist(sA.d);

      if (clipRectRef.current) {
        clipRectRef.current.setAttribute('width', String(Math.max(0, x)));
      }
      if (playheadRef.current) {
        playheadRef.current.setAttribute('x1', x.toFixed(1));
        playheadRef.current.setAttribute('x2', x.toFixed(1));
      }
      if (dotARef.current) {
        dotARef.current.setAttribute('cx', x.toFixed(1));
        dotARef.current.setAttribute('cy', yForSpeed(sA.v).toFixed(1));
      }
      if (dotBRef.current) {
        dotBRef.current.setAttribute('cx', x.toFixed(1));
        dotBRef.current.setAttribute('cy', yForSpeed(sB.v).toFixed(1));
      }
      if (sliderRef.current) {
        sliderRef.current.value = String(Math.round(f * 1000));
      }
      if (topSpeedValRef.current) {
        topSpeedValRef.current.textContent = String(Math.round(f > 0.99 ? maxEntry : Math.max(sA.v, sB.v)));
      }
      if (speedARef.current) speedARef.current.textContent = `${Math.round(sA.v)} km/h`;
      if (speedBRef.current) speedBRef.current.textContent = `${Math.round(sB.v)} km/h`;
      if (distRef.current) distRef.current.textContent = `${Math.round(sA.d)} m`;
      if (liveDeltaRef.current) {
        const dSec = Math.abs(sA.t - sB.t);
        liveDeltaRef.current.textContent = `${dSec.toFixed(2)}s`;
      }
    },
    [profA, profB, maxEntry]
  );

  // Paint full curves cleanly whenever driver matchup changes
  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setPlaying(false);
    paintFrame(1);
  }, [paintFrame]);

  useEffect(() => {
    if (!playing) return undefined;
    const durationMs = 3600;
    const startFrac = fracRef.current >= 0.99 ? 0 : fracRef.current;
    const startTime = performance.now();

    const tick = (now) => {
      const f = Math.min(1, startFrac + (now - startTime) / durationMs);
      paintFrame(f);
      if (f >= 1) {
        rafRef.current = null;
        setPlaying(false);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, paintFrame]);

  const togglePlay = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      paintFrame(1);
      return;
    }
    if (playing) {
      setPlaying(false);
      return;
    }
    if (fracRef.current >= 0.99) paintFrame(0);
    setPlaying(true);
  };

  const toggleQuiz = () => {
    const next = !quizMode;
    setQuizMode(next);
    setGuessId(null);
    if (next) {
      const pairs = [
        ['hamilton', 'verstappen'],
        ['schumacher', 'senna'],
        ['vettel', 'raikkonen'],
      ];
      const pick = pairs[Math.floor(Math.random() * pairs.length)];
      setDriverAId(pick[0]);
      setDriverBId(pick[1]);
    }
  };

  const submitGuess = (id) => {
    setGuessId(id);
    if (id === faster.spec.id && onBlindSolved) onBlindSolved();
  };

  const hideWinner = quizMode && guessId === null;

  return (
    <div className="tel-broadcast-wrap">
      <div className="tel-top-controls">
        <div className="tel-pickers">
          <label className="tel-select-label">
            <span className="tel-swatch is-a" />
            <select
              value={driverAId}
              onChange={(e) => setDriverAId(e.target.value)}
              className="tel-select"
              aria-label="Driver A"
            >
              {DRIVER_SPECS.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </label>
          <span className="tel-vs">vs</span>
          <label className="tel-select-label">
            <span className="tel-swatch is-b" />
            <select
              value={driverBId}
              onChange={(e) => setDriverBId(e.target.value)}
              className="tel-select"
              aria-label="Driver B"
            >
              {DRIVER_SPECS.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={toggleQuiz}
          className={`btn-glow telemetry-blind-btn${quizMode ? ' is-active' : ''}`}
        >
          <span className="btn-face-clip">
            <FlipText>{quizMode ? 'Exit quiz' : 'Guess faster driver'}</FlipText>
          </span>
        </button>
      </div>

      {/* Broadcast Panel modeled directly on F1 TV Corner Analysis */}
      <div className="tel-panel">
        <div className="tel-header-bar">
          <span className="tel-header-title">CORNER ANALYSIS - TURN 1</span>
          <span className="tel-header-note">Illustrative modeled profiles</span>
        </div>

        <div className="tel-body-grid">
          {/* Left column: Top Speed + Driver Legend */}
          <div className="tel-left-col">
            <div className="tel-top-speed">
              <span className="tel-kicker">TOP SPEED</span>
              <div className="tel-speed-big tabular">
                <span ref={topSpeedValRef}>{maxEntry}</span>
                <span className="tel-unit">km/h</span>
              </div>
            </div>

            <div className="tel-legend-stack">
              <div className="tel-driver-row">
                <span className="tel-bar-a" />
                <span className="tel-driver-name">{profA.spec.short.toUpperCase()}</span>
                <span className="tel-live-speed tabular" ref={speedARef}>{Math.round(profA.spec.exitKmh)} km/h</span>
              </div>
              <div className="tel-driver-row">
                <span className="tel-bar-b" />
                <span className="tel-driver-name">{profB.spec.short.toUpperCase()}</span>
                <span className="tel-live-speed tabular" ref={speedBRef}>{Math.round(profB.spec.exitKmh)} km/h</span>
              </div>
            </div>
          </div>

          {/* Center column: Dual Speed Curves + Stacked Braking/Entry/Throttle Phase Bars */}
          <div className="tel-chart-col">
            <svg viewBox="0 0 640 226" className="tel-svg" aria-label="Turn 1 speed comparison and phase bars">
              <defs>
                <clipPath id={clipId}>
                  <rect ref={clipRectRef} x="0" y="0" width="640" height="226" />
                </clipPath>
              </defs>

              {/* Vertical distance guides */}
              {[0, 100, 200, 260].map((dist) => {
                const x = xForDist(dist);
                return (
                  <g key={dist}>
                    <line x1={x} y1="22" x2={x} y2="152" stroke="var(--tel-amber)" strokeWidth="1.2" opacity="0.48" />
                    <text x={x} y="15" textAnchor={dist === 0 ? 'start' : dist === 260 ? 'end' : 'middle'} fill="var(--tel-amber)" fontSize="12" fontWeight="600">
                      {dist}m
                    </text>
                  </g>
                );
              })}

              {/* Subtle full guide curves */}
              <path d={profB.path} fill="none" stroke="var(--tel-b)" strokeWidth="2" opacity="0.22" />
              <path d={profA.path} fill="none" stroke="var(--tel-a)" strokeWidth="2" opacity="0.22" />

              {/* Track background bars for both drivers */}
              <rect x={PLOT_LEFT} y="166" width={PLOT_W} height="13" fill="var(--tel-bar-bg)" />
              <rect x={PLOT_LEFT} y="200" width={PLOT_W} height="13" fill="var(--tel-bar-bg)" />

              {/* Clipped animated live layer (both curves + both colored phase bars) */}
              <g clipPath={`url(#${clipId})`}>
                <path d={profB.path} fill="none" stroke="var(--tel-b)" strokeWidth="3.2" strokeLinejoin="round" />
                <path d={profA.path} fill="none" stroke="var(--tel-a)" strokeWidth="3.2" strokeLinejoin="round" />

                {/* Driver A Phase Bar */}
                <rect x={xForDist(profA.brakeStart)} y="166" width={xForDist(profA.brakeEnd) - xForDist(profA.brakeStart)} height="13" fill="var(--tel-brake)" />
                <rect x={xForDist(profA.brakeEnd)} y="166" width={xForDist(profA.throttleStart) - xForDist(profA.brakeEnd)} height="13" fill="var(--tel-coast)" />
                <rect x={xForDist(profA.throttleStart)} y="166" width={PLOT_RIGHT - xForDist(profA.throttleStart)} height="13" fill="var(--tel-gas)" />

                {/* Driver B Phase Bar */}
                <rect x={xForDist(profB.brakeStart)} y="200" width={xForDist(profB.brakeEnd) - xForDist(profB.brakeStart)} height="13" fill="var(--tel-brake)" />
                <rect x={xForDist(profB.brakeEnd)} y="200" width={xForDist(profB.throttleStart) - xForDist(profB.brakeEnd)} height="13" fill="var(--tel-coast)" />
                <rect x={xForDist(profB.throttleStart)} y="200" width={PLOT_RIGHT - xForDist(profB.throttleStart)} height="13" fill="var(--tel-gas)" />
              </g>

              {/* Apex minimum speed amber label */}
              <text
                x={xForDist(apexCallout.d) - 10}
                y={Math.max(52, yForSpeed(apexCallout.v) - 12)}
                textAnchor="end"
                fill="var(--tel-amber)"
                fontSize="16"
                fontWeight="700"
              >
                {Math.round(apexCallout.v)} km/h
              </text>

              {/* Shared center phase legend */}
              <g fontSize="10.5" fontWeight="600">
                <rect x="190" y="185" width="7" height="7" fill="var(--tel-brake)" />
                <text x="202" y="192" fill="var(--text-soft)">BRAKING</text>
                <rect x="282" y="185" width="7" height="7" fill="var(--tel-coast)" />
                <text x="294" y="192" fill="var(--text-soft)">ENTRY / EXIT</text>
                <rect x="394" y="185" width="7" height="7" fill="var(--tel-gas)" />
                <text x="406" y="192" fill="var(--text-soft)">FULL THROTTLE</text>
              </g>

              {/* Live scrubbing playhead + cursor dots */}
              <line ref={playheadRef} x1={PLOT_RIGHT} y1="22" x2={PLOT_RIGHT} y2="216" stroke="var(--text-primary)" strokeWidth="1.4" opacity="0.85" />
              <circle ref={dotBRef} cx={PLOT_RIGHT} cy={yForSpeed(profB.spec.exitKmh)} r="5" fill="var(--tel-b)" stroke="var(--bg)" strokeWidth="1.5" />
              <circle ref={dotARef} cx={PLOT_RIGHT} cy={yForSpeed(profA.spec.exitKmh)} r="5" fill="var(--tel-a)" stroke="var(--bg)" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Right column: Corner time & winner delta */}
          <div className="tel-right-col">
            <span className="tel-winner-name">
              {hideWinner ? 'WHO IS FASTER?' : faster.spec.short.toUpperCase()}
            </span>
            <div className="tel-time-big tabular">
              {hideWinner ? '?.??s' : `${faster.totalTime.toFixed(2)}s`}
            </div>
            <div className="tel-delta-block tabular">
              <span className="tel-delta-num" ref={liveDeltaRef}>
                {totalDelta.toFixed(2)}s
              </span>
              <span className="tel-delta-label">
                {hideWinner ? 'GAP' : 'FASTER'}
              </span>
            </div>
          </div>
        </div>

        {/* Quiz guess row when active */}
        {quizMode && (
          <div className="tel-quiz-strip">
            <span className="blind-prompt">
              {guessId === null
                ? 'Tap who finishes the 260 m corner faster:'
                : guessId === faster.spec.id
                  ? `Correct. ${faster.spec.name} is ${totalDelta.toFixed(2)}s quicker.`
                  : `${faster.spec.name} was faster by ${totalDelta.toFixed(2)}s.`}
            </span>
            <div className="seg-group">
              <button type="button" onClick={() => submitGuess(profA.spec.id)} className={`seg-btn${guessId !== null && faster.spec.id === profA.spec.id ? ' is-active' : ''}`}>
                {profA.spec.short}
              </button>
              <button type="button" onClick={() => submitGuess(profB.spec.id)} className={`seg-btn${guessId !== null && faster.spec.id === profB.spec.id ? ' is-active' : ''}`}>
                {profB.spec.short}
              </button>
            </div>
          </div>
        )}

        {/* Playback + Scrub Bar */}
        <div className="tel-playback-bar">
          <button type="button" className="btn-glow corner-play-btn" onClick={togglePlay}>
            <span className="btn-face-clip">
              <FlipText>{playing ? 'Pause' : 'Play corner'}</FlipText>
            </span>
          </button>

          <input
            ref={sliderRef}
            type="range"
            min="0"
            max="1000"
            defaultValue="1000"
            onChange={(e) => {
              if (playing) setPlaying(false);
              paintFrame(Number(e.target.value) / 1000);
            }}
            aria-label="Scrub corner distance"
            className="atelier-slider"
          />

          <span className="tel-dist-readout tabular" ref={distRef}>
            {TOTAL_DIST} m
          </span>
        </div>

        <p className="tel-takeaway">
          {hideWinner ? 'Scrub or press Play to watch braking points and minimum apex speed.' : faster.spec.note}
        </p>
      </div>
    </div>
  );
}