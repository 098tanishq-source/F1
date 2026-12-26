import React, { useEffect, useRef, useState } from 'react';
import FlipText from './FlipText.jsx';

const BASE_POINTS = [
  [160, 290],
  [360, 290],
  [575, 290],
  [665, 256],
  [690, 190],
  [642, 128],
  [535, 118],
  [468, 165],
  [405, 152],
  [355, 98],
  [255, 86],
  [158, 108],
  [104, 165],
  [104, 240],
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

function buildTrackSamples(ctrl, segs = 16) {
  const out = [];
  const n = ctrl.length;
  for (let i = 0; i < n; i += 1) {
    const p0 = ctrl[(i - 1 + n) % n];
    const p1 = ctrl[i];
    const p2 = ctrl[(i + 1) % n];
    const p3 = ctrl[(i + 2) % n];
    for (let s = 0; s < segs; s += 1) {
      out.push(catmullRom(p0, p1, p2, p3, s / segs));
    }
  }
  return out;
}

const TRACK_PTS = buildTrackSamples(BASE_POINTS, 16);
const TRACK_HALF = 36;
const START_X = 250;
const START_Y = 290;

const COMPOUND_GRIP = {
  soft: 1.12,
  medium: 1.0,
  hard: 0.9,
};

export default function HotlapGame({ setup }) {
  const canvasRef = useRef(null);
  const setupRef = useRef(setup);
  const keysRef = useRef({});
  const stateRef = useRef({
    running: false,
    x: START_X - 24,
    y: START_Y,
    angle: 0,
    speed: 0,
    lapStart: 0,
    checkpoint: false,
    lapTrace: [],
    ghostTrace: [],
    lastTraceAt: 0,
  });

  const [hud, setHud] = useState({
    running: false,
    speedKmh: 0,
    surface: 'Asphalt',
    drs: false,
    currentSec: 0,
    bestSec: null,
    lastSec: null,
  });

  useEffect(() => {
    setupRef.current = setup;
  }, [setup]);

  const startOrReset = () => {
    const st = stateRef.current;
    st.running = true;
    st.x = START_X - 24;
    st.y = START_Y;
    st.angle = 0;
    st.speed = 0;
    st.lapStart = performance.now();
    st.checkpoint = false;
    st.lapTrace = [];
    st.lastTraceAt = 0;
    setHud((h) => ({ ...h, running: true, currentSec: 0, speedKmh: 0, surface: 'Asphalt', drs: false }));
  };

  useEffect(() => {
    const onDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        if (stateRef.current.running) e.preventDefault();
      }
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onUp = (e) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown, { passive: false });
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let lastTime = performance.now();
    let hudTick = 0;

    const nearestDist = (x, y) => {
      let best = Infinity;
      for (let i = 0; i < TRACK_PTS.length; i += 2) {
        const dx = x - TRACK_PTS[i][0];
        const dy = y - TRACK_PTS[i][1];
        const d = dx * dx + dy * dy;
        if (d < best) best = d;
      }
      return Math.sqrt(best);
    };

    const drawTrack = () => {
      ctx.fillStyle = '#0e0e13';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const strokePath = (width, color) => {
        ctx.beginPath();
        TRACK_PTS.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        });
        ctx.closePath();
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = color;
        ctx.stroke();
      };

      // Subtle kerb edge, asphalt surface, and centerline
      strokePath(TRACK_HALF * 2 + 12, '#e11d48');
      strokePath(TRACK_HALF * 2, '#1f2028');
      ctx.setLineDash([12, 12]);
      strokePath(1.5, 'rgba(255,255,255,0.16)');
      ctx.setLineDash([]);

      // Start / Finish line
      ctx.fillStyle = '#f4f4f5';
      ctx.fillRect(START_X - 2, START_Y - TRACK_HALF, 4, TRACK_HALF * 2);

      // Straight-mode / DRS zone highlight along bottom straight
      ctx.strokeStyle = 'rgba(52,211,153,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(270, START_Y + TRACK_HALF - 4);
      ctx.lineTo(540, START_Y + TRACK_HALF - 4);
      ctx.stroke();
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = stateRef.current;
      const cfg = setupRef.current;
      const keys = keysRef.current;

      const throttle = keys.w || keys.arrowup;
      const brake = keys.s || keys.arrowdown;
      const left = keys.a || keys.arrowleft;
      const right = keys.d || keys.arrowright;
      const drsWanted = Boolean(keys[' '] || keys.drs);

      const wingFactor = cfg.wingAngle / 100; // 0.1..1.0
      const compGrip = COMPOUND_GRIP[cfg.compound] || 1;
      const drsActive = drsWanted && throttle;

      let surface = 'Asphalt';
      if (st.running) {
        const dist = nearestDist(st.x, st.y);
        let gripMult = 1;
        let maxSpeedMult = 1;

        if (dist > TRACK_HALF + 10) {
          surface = 'Off-track';
          gripMult = 0.52;
          maxSpeedMult = 0.45;
        } else if (dist > TRACK_HALF) {
          surface = 'Kerb';
          gripMult = 0.86;
          maxSpeedMult = 0.9;
        }

        const baseTop = 278 - wingFactor * 52 + (drsActive ? (cfg.aeroRule === 'active2026' ? 36 : 26) : 0);
        const maxSpeed = baseTop * maxSpeedMult;
        const accel = (195 + (1 - wingFactor) * 45) * gripMult;

        if (throttle) st.speed += accel * dt;
        else if (brake) st.speed -= 280 * dt;
        else st.speed *= Math.max(0, 1 - 1.35 * dt);

        st.speed = Math.max(-40, Math.min(maxSpeed, st.speed));

        const speedRatio = Math.min(1, Math.abs(st.speed) / 90);
        const turnRate = (2.15 + wingFactor * 1.15) * compGrip * (drsActive ? 0.55 : 1) * gripMult;
        if (left) st.angle -= turnRate * speedRatio * dt;
        if (right) st.angle += turnRate * speedRatio * dt;

        const prevX = st.x;
        st.x += Math.cos(st.angle) * st.speed * dt;
        st.y += Math.sin(st.angle) * st.speed * dt;
        st.x = Math.max(20, Math.min(canvas.width - 20, st.x));
        st.y = Math.max(20, Math.min(canvas.height - 20, st.y));

        if (st.y < 155 && st.x > 400) st.checkpoint = true;

        const elapsed = (now - st.lapStart) / 1000;
        if (now - st.lastTraceAt > 60) {
          st.lapTrace.push({ t: elapsed, x: st.x, y: st.y, a: st.angle });
          st.lastTraceAt = now;
        }

        // Cross start/finish moving right after hitting top-sector checkpoint
        if (st.checkpoint && prevX < START_X && st.x >= START_X && Math.abs(st.y - START_Y) < TRACK_HALF + 20) {
          const lapTime = Number(elapsed.toFixed(2));
          setHud((prev) => {
            const isBest = prev.bestSec === null || lapTime < prev.bestSec;
            if (isBest) st.ghostTrace = st.lapTrace.slice();
            return {
              ...prev,
              lastSec: lapTime,
              bestSec: isBest ? lapTime : prev.bestSec,
            };
          });
          st.lapStart = now;
          st.checkpoint = false;
          st.lapTrace = [];
        }

        hudTick += dt;
        if (hudTick >= 0.08) {
          hudTick = 0;
          setHud((prev) => ({
            ...prev,
            speedKmh: Math.round(Math.max(0, st.speed * 1.18)),
            surface,
            drs: drsActive,
            currentSec: elapsed,
          }));
        }
      }

      drawTrack();

      // Ghost car playback
      if (st.running && st.ghostTrace.length > 2) {
        const elapsed = (now - st.lapStart) / 1000;
        const gPt = st.ghostTrace.find((pt) => pt.t >= elapsed) || st.ghostTrace[st.ghostTrace.length - 1];
        ctx.save();
        ctx.translate(gPt.x, gPt.y);
        ctx.rotate(gPt.a);
        ctx.fillStyle = 'rgba(244,244,245,0.28)';
        ctx.fillRect(-11, -5, 22, 10);
        ctx.restore();
      }

      // Player car
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate(st.angle);
      ctx.fillStyle = drsActive ? '#34d399' : '#e11d48';
      ctx.fillRect(-12, -5.5, 24, 11);
      ctx.fillStyle = '#f4f4f5';
      ctx.fillRect(3, -3, 7, 6);
      ctx.restore();

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, []);

  const bindTouchKey = (key) => ({
    onPointerDown: () => {
      keysRef.current[key] = true;
    },
    onPointerUp: () => {
      keysRef.current[key] = false;
    },
    onPointerLeave: () => {
      keysRef.current[key] = false;
    },
  });

  return (
    <section id="hotlap" className="hotlap-band">
      <div className="section-wrap">
        <div className="systems-head">
          <div>
            <h2 className="section-title">Hotlap time trial</h2>
            <p className="section-sub">
              Drive with your live setup ({setup.wingAngle}% wing, {setup.compound} tyres). Use WASD or Arrows, and hold Space for {setup.aeroRule === 'active2026' ? 'Straight Mode' : 'DRS'}.
            </p>
          </div>
          <button type="button" onClick={startOrReset} className="btn-glow btn-atelier hotlap-start-btn">
            <span className="btn-face-clip">
              <FlipText>{hud.running ? 'Restart lap' : 'Start hotlap'}</FlipText>
            </span>
          </button>
        </div>

        <div className="tunnel-card">
          <canvas ref={canvasRef} width={800} height={380} className="tunnel-canvas" />
          <div className="telemetry-grid hotlap-hud">
            <div className="telemetry-cell">
              <div className="telemetry-label">Speed</div>
              <div className="telemetry-value tabular">{hud.speedKmh} km/h</div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-label">Current lap</div>
              <div className="telemetry-value tabular">{hud.currentSec.toFixed(2)}s</div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-label">Best lap</div>
              <div className="telemetry-value tabular is-green">
                {hud.bestSec !== null ? `${hud.bestSec.toFixed(2)}s` : 'No lap yet'}
              </div>
            </div>
            <div className="telemetry-cell">
              <div className="telemetry-label">Surface</div>
              <div className={`telemetry-value${hud.surface === 'Off-track' ? ' is-red' : ''}`}>
                {hud.drs ? (setup.aeroRule === 'active2026' ? 'Straight Mode' : 'DRS open') : hud.surface}
              </div>
            </div>
          </div>
        </div>

        <div className="touch-pad" aria-label="Touch driving controls">
          <button type="button" className="seg-btn" {...bindTouchKey('arrowleft')}>Left</button>
          <button type="button" className="seg-btn" {...bindTouchKey('arrowright')}>Right</button>
          <button type="button" className="seg-btn" {...bindTouchKey('arrowup')}>Gas</button>
          <button type="button" className="seg-btn" {...bindTouchKey('arrowdown')}>Brake</button>
          <button type="button" className="seg-btn" {...bindTouchKey('drs')}>Aero</button>
        </div>
      </div>
    </section>
  );
}