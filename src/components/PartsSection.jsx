import React, { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FlipText from './FlipText.jsx';
import SystemMicroLabs from './SystemMicroLabs.jsx';
import './PartsSection.css';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

export const TYRE_OPTIONS = [
  { id: 't1', label: 'Tyre 1', src: `${BASE}parts/tyer.png`, color: '#f4f4f5', textColor: '#09090b' },
  { id: 't2', label: 'Tyre 2', src: `${BASE}parts/tyer-2.png`, color: '#e11d48', textColor: '#ffffff' },
  { id: 't3', label: 'Tyre 3', src: `${BASE}parts/tyer3.png`, color: '#facc15', textColor: '#09090b' },
];

export const CAR_PARTS = [
  {
    id: 'tires',
    code: '#PT001',
    short: 'Wheels & Tyres',
    title: 'Precision wheels built for extreme load',
    summary: 'Eighteen-inch forged magnesium rims wrapped in narrower 2026 slicks channel aero load straight into the asphalt.',
    stat: '18 in rim / Soft, Medium, Hard',
    desc: 'Rim diameter stays 18 inches while tread width trims 25 mm up front and 30 mm at the rear, with teams selecting their wheel supplier.',
    image: `${BASE}parts/tyers.jpg`,
  },
  {
    id: 'front-wing',
    code: '#PT002',
    short: 'Front Wing',
    title: 'Active multi-element front wing',
    summary: 'Slices clean air first, kicks front-tyre wake away from the floor, and pivots flat on straights to cut drag.',
    stat: 'Active Corner / Straight Mode',
    desc: 'Under 2026 regulations, front and rear wing flaps switch together between Corner Mode for grip and Straight Mode for lower drag.',
    image: `${BASE}parts/front-wing.jpg`,
  },
  {
    id: 'rear-wing',
    code: '#PT003',
    short: 'Rear Wing',
    title: 'Low-drag rear wing and Overtake',
    summary: 'Locks down the rear axle under braking and pairs with Overtake Mode electrical deployment within one second.',
    stat: '1.0 s gap detection rule',
    desc: 'Overtake Mode replaces DRS in 2026 by holding full 350 kW electric deployment to 337 km/h when chasing within a second.',
    image: `${BASE}parts/rear-wing.jpg`,
  },
  {
    id: 'floor',
    code: '#PT004',
    short: 'Venturi Floor',
    title: 'Shaped underbody venturi tunnels',
    summary: 'Accelerates air beneath the chassis for low-pressure suction without the heavy drag penalty of steep wings.',
    stat: 'Ground effect and ride height',
    desc: 'The 2026 floor narrows by 150 mm to cut downforce sensitivity. Run too low and airflow stalls, triggering porpoising.',
    image: `${BASE}parts/floor.jpg`,
  },
  {
    id: 'power-unit',
    code: '#PT005',
    short: 'Power Unit',
    title: '2026 turbo-hybrid power unit',
    summary: 'Pairs a 1.6 L turbo V6 with a 350 kW electric motor for a nearly fifty-fifty split without the MGU-H.',
    stat: '400 kW ICE / 350 kW MGU-K',
    desc: 'Braking recharges a 4 MJ usable battery window. Drivers balance boost and harvest modes to avoid clipping mid-straight.',
    image: `${BASE}parts/power-unit.png`,
  },
  {
    id: 'monocoque',
    code: '#PT006',
    short: 'Tub & Halo',
    title: 'Titanium Halo and carbon cell',
    summary: 'A Grade 5 titanium Halo bolted onto a carbon survival tub built to absorb massive crash loads around the cockpit.',
    stat: '125 kN static load test',
    desc: 'Crush structures stretch impact duration by milliseconds, cutting peak G-force while the Halo survives two quasi-static 125 kN tests (about 12.75 tonnes-force).',
    image: `${BASE}parts/halo.jpg`,
  },
];

const ASSEMBLY_LAYERS = [
  { id: 'duct', label: 'Brake duct', partId: 'floor' },
  { id: 'disc', label: 'Carbon disc', partId: 'monocoque' },
  { id: 'barrel', label: 'Magnesium barrel', partId: 'tires' },
  { id: 'rim', label: 'Wheel & tyre', partId: 'front-wing' },
  { id: 'nut', label: 'Centre-lock nut', partId: 'rear-wing' },
];

const wheelCache = new Map();

function buildWheelCutout(img) {
  const maxDim = 740;
  const natW = img.naturalWidth || 1;
  const natH = img.naturalHeight || 1;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const samples = [];
  const stepX = Math.max(1, Math.floor(w / 32));
  const stepY = Math.max(1, Math.floor(h / 32));
  for (let x = 0; x < w; x += stepX) {
    const t = x * 4;
    const b = ((h - 1) * w + x) * 4;
    samples.push([data[t], data[t + 1], data[t + 2]], [data[b], data[b + 1], data[b + 2]]);
  }
  for (let y = 0; y < h; y += stepY) {
    const l = y * w * 4;
    const r = (y * w + (w - 1)) * 4;
    samples.push([data[l], data[l + 1], data[l + 2]], [data[r], data[r + 1], data[r + 2]]);
  }
  const med = (c) => {
    const v = samples.map((s) => s[c]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const mr = med(0), mg = med(1), mb = med(2);
  const bLum = 0.299 * mr + 0.587 * mg + 0.114 * mb;
  const bSat = Math.max(mr, mg, mb) - Math.min(mr, mg, mb);
  if (bLum < 210 || bSat > 28) return null;

  const total = w * h;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  const isExtBg = (p) => {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const distSq = (r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return (distSq <= 900 && sat <= 20) || (lum >= 236 && sat <= 14);
  };

  const seed = (x, y) => {
    const p = y * w + x;
    if (!visited[p]) {
      visited[p] = 1;
      if (isExtBg(p)) { bg[p] = 1; queue[tail++] = p; }
    }
  };
  for (let x = 0; x < w; x += 1) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y += 1) { seed(0, y); seed(w - 1, y); }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w, y = (p - x) / w;
    if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; if (isExtBg(p - 1)) { bg[p - 1] = 1; queue[tail++] = p - 1; } }
    if (x < w - 1 && !visited[p + 1]) { visited[p + 1] = 1; if (isExtBg(p + 1)) { bg[p + 1] = 1; queue[tail++] = p + 1; } }
    if (y > 0 && !visited[p - w]) { visited[p - w] = 1; if (isExtBg(p - w)) { bg[p - w] = 1; queue[tail++] = p - w; } }
    if (y < h - 1 && !visited[p + w]) { visited[p + w] = 1; if (isExtBg(p + w)) { bg[p + w] = 1; queue[tail++] = p + w; } }
  }

  let minX = w, maxX = -1, minY = h, maxY = -1;
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      if (!bg[row + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return null;

  const tcx = (minX + maxX) * 0.5;
  const tcy = (minY + maxY) * 0.5;
  const rOut = Math.max(maxX - minX, maxY - minY) * 0.5;
  const rLim = rOut * 0.50;
  const rLimSq = rLim * rLim;

  const seenIn = new Uint8Array(total);
  const comp = new Int32Array(total);
  const isHole = (p, strict) => {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return strict ? lum >= 242 && sat <= 12 : lum >= 232 && sat <= 18;
  };

  const x0 = Math.max(0, Math.floor(tcx - rLim)), x1 = Math.min(w - 1, Math.ceil(tcx + rLim));
  const y0 = Math.max(0, Math.floor(tcy - rLim)), y1 = Math.min(h - 1, Math.ceil(tcy + rLim));
  for (let y = y0; y <= y1; y += 1) {
    const dySq = (y - tcy) ** 2;
    for (let x = x0; x <= x1; x += 1) {
      const p = y * w + x;
      if (seenIn[p] || bg[p] || (x - tcx) ** 2 + dySq > rLimSq || !isHole(p, true)) continue;
      let ch = 0, ct = 0;
      seenIn[p] = 1;
      comp[ct++] = p;
      while (ch < ct) {
        const cp = comp[ch++];
        const cx = cp % w, cy = (cp - cx) / w;
        if (cx > x0 && !seenIn[cp - 1] && !bg[cp - 1] && (cx - 1 - tcx) ** 2 + (cy - tcy) ** 2 <= rLimSq && isHole(cp - 1, false)) { seenIn[cp - 1] = 1; comp[ct++] = cp - 1; }
        if (cx < x1 && !seenIn[cp + 1] && !bg[cp + 1] && (cx + 1 - tcx) ** 2 + (cy - tcy) ** 2 <= rLimSq && isHole(cp + 1, false)) { seenIn[cp + 1] = 1; comp[ct++] = cp + 1; }
        if (cy > y0 && !seenIn[cp - w] && !bg[cp - w] && (cx - tcx) ** 2 + (cy - 1 - tcy) ** 2 <= rLimSq && isHole(cp - w, false)) { seenIn[cp - w] = 1; comp[ct++] = cp - w; }
        if (cy < y1 && !seenIn[cp + w] && !bg[cp + w] && (cx - tcx) ** 2 + (cy + 1 - tcy) ** 2 <= rLimSq && isHole(cp + w, false)) { seenIn[cp + w] = 1; comp[ct++] = cp + w; }
      }
      if (ct >= 120) {
        for (let k = 0; k < ct; k += 1) bg[comp[k]] = 1;
      }
    }
  }

  for (let p = 0; p < total; p += 1) {
    if (bg[p]) data[p * 4 + 3] = 0;
  }

  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const p = y * w + x;
      if (bg[p]) continue;
      const adj = bg[p - 1] + bg[p + 1] + bg[p - w] + bg[p + w];
      if (!adj) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 210 && sat < 24) data[i + 3] = 56;
      else if (lum > 175 && sat < 22 && adj >= 2) {
        data[i + 3] = 144;
        data[i] = Math.round(r * 0.72);
        data[i + 1] = Math.round(g * 0.72);
        data[i + 2] = Math.round(b * 0.72);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const side = Math.max(cw, ch) + 8;
  const sq = document.createElement('canvas');
  sq.width = side;
  sq.height = side;
  const sctx = sq.getContext('2d');
  if (!sctx) return null;
  sctx.drawImage(canvas, minX, minY, cw, ch, Math.round((side - cw) * 0.5), Math.round((side - ch) * 0.5), cw, ch);
  return sq.toDataURL('image/png');
}

function loadCutout(url) {
  if (wheelCache.has(url)) return Promise.resolve(wheelCache.get(url));
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      let cutoutUrl = null;
      try { cutoutUrl = buildWheelCutout(img); } catch { cutoutUrl = null; }
      const result = cutoutUrl
        ? { src: cutoutUrl, failed: false, cleaned: true }
        : { src: url, failed: false, cleaned: false };
      wheelCache.set(url, result);
      resolve(result);
    };
    img.onerror = () => {
      const result = { src: '', failed: true, cleaned: false };
      wheelCache.set(url, result);
      resolve(result);
    };
    img.src = url;
  });
}

function useWheelCutout(url) {
  const [state, setState] = useState(() => wheelCache.get(url) || { src: '', failed: false, cleaned: false });

  useEffect(() => {
    let active = true;
    loadCutout(url).then((res) => {
      if (active) setState(res);
    });
    return () => { active = false; };
  }, [url]);

  return state;
}

function FallbackWheelSVG() {
  return (
    <svg viewBox="0 0 200 200" className="rim-svg" aria-hidden="true">
      <circle cx="100" cy="100" r="94" fill="var(--px-rim-deep)" stroke="var(--px-rim-mid)" strokeWidth="6" />
      <circle cx="100" cy="100" r="56" fill="none" stroke="var(--px-rim-hi)" strokeWidth="3" />
      <circle cx="100" cy="100" r="14" fill="var(--px-accent)" />
    </svg>
  );
}

function RimVisual({ tyreUrl, alt = 'Formula 1 wheel and tyre', decorative = false }) {
  const { src, failed, cleaned } = useWheelCutout(tyreUrl);
  if (failed) return <FallbackWheelSVG />;
  if (!src) return null;
  return (
    <img
      src={src}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      className={`rim-full-img${cleaned ? '' : ' is-circle-fallback'}`}
      draggable="false"
    />
  );
}

function PartPhoto({ part }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [part.image]);
  if (failed) {
    return (
      <svg viewBox="0 0 560 360" aria-hidden="true">
        <rect width="560" height="360" fill="var(--px-surface)" />
        <text x="26" y="330" fill="var(--px-muted)" fontSize="13">{part.code}</text>
      </svg>
    );
  }
  return <img src={part.image} alt={part.title} onError={() => setFailed(true)} loading="lazy" />;
}

function ExplodedWheelAssembly({ tyreUrl, onSelectPart, slowMode }) {
  return (
    <div className="asm-scroll-wrap">
      <div className="asm-stage" role="group" aria-label="Exploded Formula 1 wheel assembly">
        <div className="asm-axis" aria-hidden="true" />
        {ASSEMBLY_LAYERS.map((layer) => (
          <button key={layer.id} type="button" className="asm-layer" onClick={() => onSelectPart(layer.partId)}>
            <span className="asm-label">{layer.label}</span>
            <span className="asm-stem" aria-hidden="true" />
            <div className="asm-piece">
              {layer.id === 'duct' && <div className="asm-duct"><div className="asm-duct-inner" /></div>}
              {layer.id === 'disc' && <div className="asm-disc"><div className="asm-disc-hat" /></div>}
              {layer.id === 'barrel' && (
                <div className="asm-barrel">
                  <span className="asm-barrel-cap is-back" />
                  <span className="asm-barrel-cap is-front" />
                </div>
              )}
              {layer.id === 'rim' && (
                <div className="asm-rim-tilt">
                  <div className={`rim-spin-inner${slowMode ? ' is-spinning-slow' : ' is-spinning'}`}>
                    <RimVisual tyreUrl={tyreUrl} alt="Rotating wheel and tyre layer" />
                  </div>
                </div>
              )}
              {layer.id === 'nut' && <div className="asm-nut"><span className="asm-nut-face" /></div>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PartsSection({ setup, onChangeSetup, onDrawerChange }) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const rimScrollRef = useRef(null);
  const progressBarRef = useRef(null);
  const slowModeRef = useRef(false);
  const calGradId = `${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-cal`;

  const [activeIdx, setActiveIdx] = useState(0);
  const [tyreIdx, setTyreIdx] = useState(0);
  const [drawerId, setDrawerId] = useState(null);
  const [slowMode, setSlowMode] = useState(false);

  const drawerPart = CAR_PARTS.find((p) => p.id === drawerId) || null;
  const activePart = CAR_PARTS[activeIdx] || CAR_PARTS[0];
  const activeTyre = TYRE_OPTIONS[tyreIdx] || TYRE_OPTIONS[0];

  useEffect(() => {
    slowModeRef.current = slowMode;
  }, [slowMode]);

  useEffect(() => {
    const t = setTimeout(() => {
      TYRE_OPTIONS.forEach((opt) => loadCutout(opt.src));
    }, 180);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (onDrawerChange) onDrawerChange(Boolean(drawerPart));
    if (!drawerPart) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setDrawerId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerPart, onDrawerChange]);

  // Momentum spin loop: idle F1 rotation + scroll-push velocity that coasts down smoothly
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let angle = 0;
    let boostVel = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let rafId = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      // Add rotational kick proportional to scroll delta (clamped so huge jumps stay smooth)
      const kick = Math.max(-18, Math.min(18, dy * 0.42));
      boostVel = Math.max(-28, Math.min(28, boostVel + kick));
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const baseSpeed = slowModeRef.current ? 18 : 110; // deg/sec
      const scrollScale = slowModeRef.current ? 0.35 : 1;
      angle = (angle + (baseSpeed + boostVel * 32 * scrollScale) * dt) % 36000;
      boostVel *= Math.pow(0.08, dt);
      if (Math.abs(boostVel) < 0.02) boostVel = 0;

      if (rimScrollRef.current) {
        rimScrollRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 901px)', () => {
        if (gridRef.current) {
          ScrollTrigger.create({
            trigger: gridRef.current,
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress)})`;
              }
            },
          });
        }

        gsap.fromTo(
          '.parts-watermark',
          { xPercent: 6, opacity: 0.035 },
          {
            xPercent: -4,
            opacity: 0.095,
            ease: 'none',
            scrollTrigger: { trigger: '.parts-intro-beat', start: 'top 90%', end: 'bottom 20%', scrub: 0.5 },
          }
        );

        CAR_PARTS.forEach((_, i) => {
          ScrollTrigger.create({
            trigger: `.parts-flow-card-${i}`,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => setActiveIdx(i),
            onEnterBack: () => setActiveIdx(i),
          });
        });
      });
    }, sectionRef);

    return () => { mm.revert(); ctx.revert(); };
  }, []);

  const jumpToPart = (idx) => {
    setActiveIdx(idx);
    document.getElementById(`part-item-${idx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section id="systems" ref={sectionRef} className="parts-expo">
      <div ref={gridRef} className="parts-sticky-grid">
        <div className="parts-rim-col">
          <div className="parts-rim-sticky">
            <button
              type="button"
              className="rim-stage-btn"
              onClick={() => setSlowMode((s) => !s)}
              aria-pressed={slowMode}
              aria-label={slowMode ? 'Speed up tyre rotation' : 'Slow down tyre rotation'}
              title={slowMode ? 'Click for full speed' : 'Click to slow the tyre'}
            >
              <svg viewBox="0 0 400 400" className="rim-caliper-arc" aria-hidden="true">
                <defs>
                  <linearGradient id={calGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'var(--px-accent)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--px-caliper-dark)' }} />
                  </linearGradient>
                </defs>
                <path
                  d="M 268.4 138.4 A 92 92 0 0 1 268.4 261.6 L 241.0 232.0 A 52 52 0 0 0 241.0 168.0 Z"
                  fill={`url(#${calGradId})`}
                  opacity="0.92"
                />
              </svg>

              <div ref={rimScrollRef} className="rim-scroll-rotator">
                <div className="rim-spin-inner">
                  <RimVisual tyreUrl={activeTyre.src} alt={`${activeTyre.label} Formula 1 wheel and tyre`} />
                </div>
              </div>

              <span className="rim-static-glint" aria-hidden="true" />
            </button>

            <div className="parts-rim-controls" style={{ marginTop: '1.25rem' }}>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  color: 'rgba(244, 244, 245, 0.72)',
                  letterSpacing: '0.03em',
                  marginBottom: '0.35rem',
                }}
              >
                Click to change tyres
              </span>
              <div
                className="parts-tyre-switcher"
                role="tablist"
                aria-label="Choose tyre compound photo"
                style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' }}
              >
                {TYRE_OPTIONS.map((t, idx) => {
                  const isActive = tyreIdx === idx;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setTyreIdx(idx)}
                      className={`parts-tyre-btn${isActive ? ' is-active' : ''}`}
                      style={{
                        backgroundColor: t.color,
                        color: t.textColor,
                        border: isActive ? '2px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.25)',
                        opacity: isActive ? 1 : 0.65,
                        fontWeight: 600,
                        padding: '0.3rem 0.7rem',
                        fontSize: '0.75rem',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'opacity 160ms ease, transform 160ms ease',
                        transform: isActive ? 'translateY(-1px)' : 'none',
                      }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="parts-jump-row" role="navigation" aria-label="Jump to car part">
                {CAR_PARTS.map((part, idx) => (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => jumpToPart(idx)}
                    className={`parts-jump-btn${activeIdx === idx ? ' is-active' : ''}`}
                    aria-label={`Jump to ${part.short}`}
                  >
                    {`0${idx + 1}`}
                  </button>
                ))}
              </div>
              <div className="parts-progress" aria-hidden="true">
                <div ref={progressBarRef} className="parts-progress-fill" />
              </div>
              <div className="parts-rim-caption">
                <span className="parts-rim-active-name">{activePart.short}</span>
                <button type="button" className="parts-spin-toggle" onClick={() => setSlowMode((s) => !s)}>
                  {slowMode ? 'Full speed' : 'Slow the tyre'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="parts-flow-col">
          <div className="parts-flow-inner">
            <div className="parts-intro-beat">
              <p className="parts-watermark" aria-hidden="true">125 kN</p>
              <div className="parts-intro-copy">
                <h2 className="parts-material-heading">Forged magnesium and Grade 5 titanium</h2>
                <p className="parts-material-desc">
                  Teams pair forged magnesium 18-inch rims with Grade 5 Ti-6Al-4V titanium Halo structures certified to survive two 125 kN static load tests.
                </p>
                <div className="parts-spec-strip">
                  <div className="parts-spec-item">
                    <span className="parts-spec-val">18 in</span>
                    <span className="parts-spec-key">Wheel rim</span>
                  </div>
                  <div className="parts-spec-item">
                    <span className="parts-spec-val">125 kN</span>
                    <span className="parts-spec-key">Halo static test</span>
                  </div>
                  <div className="parts-spec-item">
                    <span className="parts-spec-val">12.75 t</span>
                    <span className="parts-spec-key">Force equivalent</span>
                  </div>
                </div>
                <div className="parts-material-actions">
                  <button type="button" className="parts-action-btn flip-trigger" onClick={() => setDrawerId('monocoque')}>
                    <FlipText>Test crash load</FlipText>
                  </button>
                  <button type="button" className="parts-spin-toggle" onClick={() => setSlowMode((s) => !s)}>
                    {slowMode ? 'Full speed' : 'Slow the tyre'}
                  </button>
                </div>
              </div>
            </div>

            {CAR_PARTS.map((part, idx) => (
              <article key={part.id} id={`part-item-${idx}`} className={`parts-flow-card parts-flow-card-${idx}`}>
                <div className="parts-flow-meta">
                  <span className="parts-flow-num">{`0${idx + 1} / 0${CAR_PARTS.length}`}</span>
                  <span className="parts-flow-stat">{part.stat}</span>
                </div>
                <h3 className="parts-flow-title">{part.title}</h3>
                <button
                  type="button"
                  className="parts-media-frame"
                  onClick={() => setDrawerId(part.id)}
                  aria-label={`Open live lab for ${part.title}`}
                >
                  <PartPhoto part={part} />
                </button>
                <div className="parts-flow-footer">
                  <p className="parts-flow-desc">{part.summary}</p>
                  <button type="button" className="parts-action-btn flip-trigger" onClick={() => setDrawerId(part.id)}>
                    <FlipText>Inspect live lab</FlipText>
                  </button>
                </div>
              </article>
            ))}

            <div className="parts-assembly-beat">
              <h3 className="parts-assembly-heading">Detailed assembly built layer by layer</h3>
              <ExplodedWheelAssembly tyreUrl={activeTyre.src} onSelectPart={(id) => setDrawerId(id)} slowMode={slowMode} />
            </div>
          </div>
        </div>
      </div>

      <div className={`part-drawer-backdrop${drawerPart ? ' is-open' : ''}`} onClick={() => setDrawerId(null)} aria-hidden={!drawerPart}>
        <aside
          className="part-drawer"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={drawerPart ? drawerPart.title : 'Part inspector'}
          onClick={(e) => e.stopPropagation()}
        >
          {drawerPart && (
            <>
              <div className="part-drawer-rim" aria-hidden="true">
                <div className={`rim-spin-inner${slowMode ? ' is-spinning-slow' : ' is-spinning'}`}>
                  <RimVisual tyreUrl={activeTyre.src} decorative />
                </div>
              </div>
              <div className="part-drawer-top">
                <span className="part-drawer-code">{drawerPart.code}</span>
                <button type="button" className="part-close-btn flip-trigger" onClick={() => setDrawerId(null)}>
                  <FlipText>Close</FlipText>
                </button>
              </div>
              <div className="part-drawer-media"><PartPhoto part={drawerPart} /></div>
              <p className="part-drawer-stat">{drawerPart.stat}</p>
              <h3 className="part-drawer-title">{drawerPart.title}</h3>
              <p className="part-drawer-desc">{drawerPart.desc}</p>
              <SystemMicroLabs subId={drawerPart.id} setup={setup} onChangeSetup={onChangeSetup} />
            </>
          )}
        </aside>
      </div>
    </section>
  );
}