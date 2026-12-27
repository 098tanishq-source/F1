import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import FlipText from './FlipText.jsx';

const BASE = import.meta.env.BASE_URL;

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
    name: 'Sir Lewis Hamilton',
    short: 'Sir Lewis Hamilton',
    team: 'Mercedes-AMG Petronas F1 Team',
    teamShort: 'MERCEDES-AMG PETRONAS',
    teamColor: '#00D2BE',
    teamGlow: 'rgba(0, 210, 190, 0.18)',
    trophyTitle: '2020 Turkish GP',
    trophySubtitle: '7th World Drivers Championship · Istanbul Park',
    trophyImage: `${BASE}trophies/LHWDC.jpg`,
    topKmh: 299,
    brakeStart: 50,
    apexM: 184,
    apexKmh: 84,
    throttleM: 204,
    exitKmh: 194,
    blip: false,
    note: 'Smooth trail-braking deeper into the apex lets Sir Lewis Hamilton carry higher minimum corner speed (84 km/h) and a cleaner exit.',
  },
  {
    id: 'verstappen',
    name: 'Max Verstappen',
    short: 'Max Verstappen',
    team: 'Oracle Red Bull Racing',
    teamShort: 'ORACLE RED BULL RACING',
    teamColor: '#DC0000',
    teamGlow: 'rgba(220, 0, 0, 0.18)',
    trophyTitle: '2024 Las Vegas GP',
    trophySubtitle: '4th World Drivers Championship · Las Vegas Strip',
    trophyImage: `${BASE}trophies/MVWDC.jpg`,
    topKmh: 303,
    brakeStart: 36,
    apexM: 170,
    apexKmh: 72,
    throttleM: 194,
    exitKmh: 182,
    blip: false,
    note: 'Earlier, harder braking with a sharper V-line dips Max Verstappen to 72 km/h at the apex before rotating early onto the straight.',
  },
  {
    id: 'schumacher',
    name: 'Michael Schumacher',
    short: 'Michael Schumacher',
    team: 'Scuderia Ferrari',
    teamShort: 'SCUDERIA FERRARI',
    teamColor: '#FF2800',
    teamGlow: 'rgba(255, 40, 0, 0.16)',
    trophyTitle: '2004 Belgian GP',
    trophySubtitle: '7th World Drivers Championship · Spa-Francorchamps',
    trophyImage: `${BASE}trophies/MSWDCjpg.jpg`,
    topKmh: 298,
    brakeStart: 54,
    apexM: 176,
    apexKmh: 79,
    throttleM: 196,
    exitKmh: 191,
    blip: false,
    note: 'Late hard braking and decisive rotation get the car pointed straight early.',
  },
  {
    id: 'senna',
    name: 'Ayrton Senna',
    short: 'Ayrton Senna',
    team: 'McLaren Honda',
    teamShort: 'McLAREN HONDA',
    teamColor: '#FF8000',
    teamGlow: 'rgba(255, 128, 0, 0.16)',
    trophyTitle: '1991 Japanese GP',
    trophySubtitle: '3rd World Drivers Championship · Suzuka',
    trophyImage: `${BASE}trophies/ASWDC.jpg`,
    topKmh: 295,
    brakeStart: 42,
    apexM: 172,
    apexKmh: 75,
    throttleM: 198,
    exitKmh: 185,
    blip: true,
    note: 'Distinct mid-corner throttle blips keep the turbo spooled before full exit gas.',
  },
  {
    id: 'vettel',
    name: 'Sebastian Vettel',
    short: 'Sebastian Vettel',
    team: 'Red Bull Racing',
    teamShort: 'RED BULL RACING',
    teamColor: '#3671C6',
    teamGlow: 'rgba(54, 113, 198, 0.16)',
    trophyTitle: '2013 Indian GP',
    trophySubtitle: '4th World Drivers Championship · Buddh International',
    trophyImage: `${BASE}trophies/SVWDC.jpg`,
    topKmh: 297,
    brakeStart: 45,
    apexM: 180,
    apexKmh: 78,
    throttleM: 201,
    exitKmh: 187,
    blip: false,
    note: 'Clean single braking pulse built around high-downforce rear stability.',
  },
  {
    id: 'raikkonen',
    name: 'Kimi Räikkönen',
    short: 'Kimi Räikkönen',
    team: 'Scuderia Ferrari',
    teamShort: 'SCUDERIA FERRARI',
    teamColor: '#E11D48',
    teamGlow: 'rgba(225, 29, 72, 0.16)',
    trophyTitle: '2007 Brazilian GP',
    trophySubtitle: '1st World Drivers Championship · Interlagos',
    trophyImage: `${BASE}trophies/KRWDC.jpg`,
    topKmh: 296,
    brakeStart: 40,
    apexM: 178,
    apexKmh: 76,
    throttleM: 205,
    exitKmh: 184,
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
  // Inflection points synced directly to the plotted speed curve:
  // Braking: initial deceleration (brakeStart) until just before apex (apexM - 10)
  // Entry / Exit: centered around minimum apex speed (apexM - 10 to throttleM)
  // Full Throttle: begins strictly after the apex (throttleM to 260m)
  const brakeEnd = Math.max(spec.brakeStart + 18, spec.apexM - 10);

  for (let d = 0; d <= TOTAL_DIST; d += STEP_M) {
    let v = spec.topKmh;
    if (d <= spec.brakeStart) {
      v = spec.topKmh;
    } else if (d <= spec.apexM) {
      const u = (d - spec.brakeStart) / (spec.apexM - spec.brakeStart);
      v = spec.apexKmh + (spec.topKmh - spec.apexKmh) * (1 - u) ** 1.48;
      if (spec.blip && u > 0.55 && u < 0.9) {
        v += 3.2 * Math.sin(((u - 0.55) / 0.35) * Math.PI * 4);
      }
    } else if (d <= spec.throttleM) {
      const u = (d - spec.apexM) / (spec.throttleM - spec.apexM);
      v = spec.apexKmh + 12 * u ** 1.1;
    } else {
      const u = (d - spec.throttleM) / (TOTAL_DIST - spec.throttleM);
      v = spec.apexKmh + 12 + (spec.exitKmh - (spec.apexKmh + 12)) * u ** 0.76;
    }
    pts.push({ d, v, t: 0 });
  }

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

function TrophyCard({ spec }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [spec.trophyImage]);

  return (
    <div
      className="tel-trophy-card"
      style={{ '--driver-color': spec.teamColor, '--driver-glow': spec.teamGlow }}
    >
      <div className="tel-trophy-visual">
        {spec.trophyImage && !imgFailed ? (
          <img
            src={spec.trophyImage}
            alt={spec.trophyTitle}
            onError={() => setImgFailed(true)}
            className="tel-trophy-img"
            loading="lazy"
          />
        ) : (
          <svg viewBox="0 0 64 64" className="tel-trophy-svg" aria-hidden="true">
            <path
              d="M18 12 H46 V22 C46 31 39 38 32 38 C25 38 18 31 18 22 Z"
              fill="none"
              stroke="var(--driver-color)"
              strokeWidth="2.8"
            />
            <path d="M18 16 H11 C11 24 14 28 19 29" fill="none" stroke="var(--driver-color)" strokeWidth="2.4" />
            <path d="M46 16 H53 C53 24 50 28 45 29" fill="none" stroke="var(--driver-color)" strokeWidth="2.4" />
            <line x1="32" y1="38" x2="32" y2="49" stroke="var(--driver-color)" strokeWidth="3" />
            <rect x="21" y="49" width="22" height="6" fill="var(--driver-color)" />
          </svg>
        )}
      </div>

      <div className="tel-trophy-copy">
        <span className="tel-trophy-driver">{spec.name}</span>
        <strong className="tel-trophy-title">{spec.trophyTitle}</strong>
        <span className="tel-trophy-sub">{spec.trophySubtitle}</span>
      </div>
    </div>
  );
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
  const maxEntry = Math.max(profA.spec.topKmh, profB.spec.topKmh);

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

      if (clipRectRef.current) clipRectRef.current.setAttribute('width', String(Math.max(0, x)));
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
      if (sliderRef.current) sliderRef.current.value = String(Math.round(f * 1000));
      if (topSpeedValRef.current) {
        topSpeedValRef.current.textContent = String(Math.round(f > 0.99 ? maxEntry : Math.max(sA.v, sB.v)));
      }
      if (speedARef.current) speedARef.current.textContent = `${Math.round(sA.v)} km/h`;
      if (speedBRef.current) speedBRef.current.textContent = `${Math.round(sB.v)} km/h`;
      if (distRef.current) distRef.current.textContent = `${Math.round(sA.d)} m`;
      if (liveDeltaRef.current) {
        liveDeltaRef.current.textContent = `${Math.abs(sA.t - sB.t).toFixed(2)}s`;
      }
    },
    [profA, profB, maxEntry]
  );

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
    <div
      className="tel-broadcast-wrap"
      style={{
        '--tel-a': profA.spec.teamColor,
        '--tel-b': profB.spec.teamColor,
        '--tel-glow-a': profA.spec.teamGlow,
        '--tel-glow-b': profB.spec.teamGlow,
      }}
    >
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

      {/* Broadcast Panel with dynamic team livery backdrop */}
      <div className="tel-panel">
        <div className="tel-header-bar">
          <span className="tel-header-title">CORNER ANALYSIS - TURN 1</span>
          <span className="tel-header-note">
            {profA.spec.team} vs {profB.spec.team}
          </span>
        </div>

        <div className="tel-body-grid">
          <div className="tel-team-watermark" aria-hidden="true">
            <span>{profA.spec.teamShort}</span>
            <span>{profB.spec.teamShort}</span>
          </div>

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
                <span className="tel-driver-name" style={{ color: profA.spec.teamColor }}>
                  {profA.spec.name}
                </span>
                <span className="tel-live-speed tabular" ref={speedARef}>
                  {Math.round(profA.spec.exitKmh)} km/h
                </span>
              </div>
              <div className="tel-driver-row">
                <span className="tel-bar-b" />
                <span className="tel-driver-name" style={{ color: profB.spec.teamColor }}>
                  {profB.spec.name}
                </span>
                <span className="tel-live-speed tabular" ref={speedBRef}>
                  {Math.round(profB.spec.exitKmh)} km/h
                </span>
              </div>
            </div>
          </div>

          <div className="tel-chart-col">
            <svg viewBox="0 0 640 226" className="tel-svg" aria-label="Turn 1 speed comparison and phase bars">
              <defs>
                <clipPath id={clipId}>
                  <rect ref={clipRectRef} x="0" y="0" width="640" height="226" />
                </clipPath>
              </defs>

              {[0, 100, 200, 260].map((dist) => {
                const x = xForDist(dist);
                return (
                  <g key={dist}>
                    <line x1={x} y1="22" x2={x} y2="152" stroke="var(--tel-amber)" strokeWidth="1.2" opacity="0.48" />
                    <text
                      x={x}
                      y="15"
                      textAnchor={dist === 0 ? 'start' : dist === 260 ? 'end' : 'middle'}
                      fill="var(--tel-amber)"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {dist}m
                    </text>
                  </g>
                );
              })}

              <path d={profB.path} fill="none" stroke="var(--tel-b)" strokeWidth="2" opacity="0.24" />
              <path d={profA.path} fill="none" stroke="var(--tel-a)" strokeWidth="2" opacity="0.24" />

              <rect x={PLOT_LEFT} y="166" width={PLOT_W} height="13" fill="var(--tel-bar-bg)" />
              <rect x={PLOT_LEFT} y="200" width={PLOT_W} height="13" fill="var(--tel-bar-bg)" />

              <g clipPath={`url(#${clipId})`}>
                <path d={profB.path} fill="none" stroke="var(--tel-b)" strokeWidth="3.2" strokeLinejoin="round" />
                <path d={profA.path} fill="none" stroke="var(--tel-a)" strokeWidth="3.2" strokeLinejoin="round" />

                <rect x={xForDist(profA.brakeStart)} y="166" width={Math.max(0, xForDist(profA.brakeEnd) - xForDist(profA.brakeStart))} height="13" fill="var(--tel-brake)" />
                <rect x={xForDist(profA.brakeEnd)} y="166" width={Math.max(0, xForDist(profA.throttleStart) - xForDist(profA.brakeEnd))} height="13" fill="var(--tel-coast)" />
                <rect x={xForDist(profA.throttleStart)} y="166" width={Math.max(0, PLOT_RIGHT - xForDist(profA.throttleStart))} height="13" fill="var(--tel-gas)" />

                <rect x={xForDist(profB.brakeStart)} y="200" width={Math.max(0, xForDist(profB.brakeEnd) - xForDist(profB.brakeStart))} height="13" fill="var(--tel-brake)" />
                <rect x={xForDist(profB.brakeEnd)} y="200" width={Math.max(0, xForDist(profB.throttleStart) - xForDist(profB.brakeEnd))} height="13" fill="var(--tel-coast)" />
                <rect x={xForDist(profB.throttleStart)} y="200" width={Math.max(0, PLOT_RIGHT - xForDist(profB.throttleStart))} height="13" fill="var(--tel-gas)" />
              </g>

              <text
                x={xForDist(profA.minPt.d) + 8}
                y={Math.max(46, yForSpeed(profA.minPt.v) - 10)}
                textAnchor="start"
                fill="var(--tel-a)"
                fontSize="12"
                fontWeight="700"
              >
                {Math.round(profA.minPt.v)} km/h
              </text>
              <text
                x={xForDist(profB.minPt.d) - 8}
                y={Math.min(150, yForSpeed(profB.minPt.v) + 16)}
                textAnchor="end"
                fill="var(--tel-b)"
                fontSize="12"
                fontWeight="700"
              >
                {Math.round(profB.minPt.v)} km/h
              </text>

              <g fontSize="10.5" fontWeight="600">
                <rect x="190" y="185" width="7" height="7" fill="var(--tel-brake)" />
                <text x="202" y="192" fill="var(--text-soft)">BRAKING</text>
                <rect x="282" y="185" width="7" height="7" fill="var(--tel-coast)" />
                <text x="294" y="192" fill="var(--text-soft)">ENTRY / EXIT</text>
                <rect x="394" y="185" width="7" height="7" fill="var(--tel-gas)" />
                <text x="406" y="192" fill="var(--text-soft)">FULL THROTTLE</text>
              </g>

              <line ref={playheadRef} x1={PLOT_RIGHT} y1="22" x2={PLOT_RIGHT} y2="216" stroke="var(--text-primary)" strokeWidth="1.4" opacity="0.85" />
              <circle ref={dotBRef} cx={PLOT_RIGHT} cy={yForSpeed(profB.spec.exitKmh)} r="5" fill="var(--tel-b)" stroke="var(--bg)" strokeWidth="1.5" />
              <circle ref={dotARef} cx={PLOT_RIGHT} cy={yForSpeed(profA.spec.exitKmh)} r="5" fill="var(--tel-a)" stroke="var(--bg)" strokeWidth="1.5" />
            </svg>
          </div>

          <div className="tel-right-col">
            <span
              className="tel-winner-name"
              style={{ color: hideWinner ? undefined : faster.spec.teamColor }}
            >
              {hideWinner ? 'WHO IS FASTER?' : faster.spec.name}
            </span>
            <div className="tel-time-big tabular">
              {hideWinner ? '?.??s' : `${faster.totalTime.toFixed(2)}s`}
            </div>
            <div className="tel-delta-block tabular">
              <span className="tel-delta-num" ref={liveDeltaRef}>
                {totalDelta.toFixed(2)}s
              </span>
              <span className="tel-delta-label">{hideWinner ? 'GAP' : 'FASTER'}</span>
            </div>
          </div>
        </div>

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
              <button
                type="button"
                onClick={() => submitGuess(profA.spec.id)}
                className={`seg-btn${guessId !== null && faster.spec.id === profA.spec.id ? ' is-active' : ''}`}
              >
                {profA.spec.short}
              </button>
              <button
                type="button"
                onClick={() => submitGuess(profB.spec.id)}
                className={`seg-btn${guessId !== null && faster.spec.id === profB.spec.id ? ' is-active' : ''}`}
              >
                {profB.spec.short}
              </button>
            </div>
          </div>
        )}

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
          {hideWinner ? 'Scrub or press Play to watch braking points and apex speed.' : faster.spec.note}
        </p>
      </div>

      {/* Championship-Clinching Trophy Cards */}
      <div className="tel-trophies-row">
        <TrophyCard spec={profA.spec} />
        <TrophyCard spec={profB.spec} />
      </div>
    </div>
  );
}