import React, { useEffect, useRef, useState } from 'react';

const BASE = import.meta.env.BASE_URL;
const IMG_2024 = `${BASE}models/rb-24.jpg`;
const IMG_2026 = `${BASE}models/rb-26.jpg`;

const cutoutCache = new Map();

/**
 * Strips the white studio background via edge-seeded flood-fill, softens 1px
 * JPEG fringe halos, tightly crops to the car bounding box, and rotates 90°
 * clockwise so vertical top-down photos sit horizontally (nose pointing right).
 */
function buildHorizontalCutout(img) {
  const maxDim = 1000;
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

  // Sample border pixels to confirm white/light studio background
  const samples = [];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));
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
  if (bLum < 200) return null;

  const total = w * h;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (p) => {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const distSq = (r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // Also catches faint grey corner shadows from studio cutouts
    return (distSq <= 1600 && sat <= 24) || (lum >= 224 && sat <= 16);
  };

  const seed = (x, y) => {
    const p = y * w + x;
    if (!visited[p]) {
      visited[p] = 1;
      if (isBg(p)) {
        bg[p] = 1;
        queue[tail++] = p;
      }
    }
  };
  for (let x = 0; x < w; x += 1) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y += 1) { seed(0, y); seed(w - 1, y); }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; if (isBg(p - 1)) { bg[p - 1] = 1; queue[tail++] = p - 1; } }
    if (x < w - 1 && !visited[p + 1]) { visited[p + 1] = 1; if (isBg(p + 1)) { bg[p + 1] = 1; queue[tail++] = p + 1; } }
    if (y > 0 && !visited[p - w]) { visited[p - w] = 1; if (isBg(p - w)) { bg[p - w] = 1; queue[tail++] = p - w; } }
    if (y < h - 1 && !visited[p + w]) { visited[p + w] = 1; if (isBg(p + w)) { bg[p + w] = 1; queue[tail++] = p + w; } }
  }

  let minX = w, maxX = -1, minY = h, maxY = -1;
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      const p = row + x;
      if (bg[p]) {
        data[p * 4 + 3] = 0;
      } else {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return null;

  // Soften 1px anti-aliased white border halo around dark carbon/tyre edges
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
      if (lum > 205 && sat < 26) data[i + 3] = 48;
      else if (lum > 170 && sat < 24 && adj >= 2) {
        data[i + 3] = 136;
        data[i] = Math.round(r * 0.72);
        data[i + 1] = Math.round(g * 0.72);
        data[i + 2] = Math.round(b * 0.72);
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const pad = 12;
  const isVertical = ch > cw;

  const out = document.createElement('canvas');
  if (isVertical) {
    // Rotate 90° clockwise so nose faces right
    out.width = ch + pad * 2;
    out.height = cw + pad * 2;
    const octx = out.getContext('2d');
    if (!octx) return null;
    octx.translate(out.width / 2, out.height / 2);
    octx.rotate(Math.PI / 2);
    octx.drawImage(canvas, minX, minY, cw, ch, -cw / 2, -ch / 2, cw, ch);
  } else {
    out.width = cw + pad * 2;
    out.height = ch + pad * 2;
    const octx = out.getContext('2d');
    if (!octx) return null;
    octx.drawImage(canvas, minX, minY, cw, ch, pad, pad, cw, ch);
  }

  return out.toDataURL('image/png');
}

function useSmartCutout(url) {
  const [src, setSrc] = useState(() => cutoutCache.get(url) || '');

  useEffect(() => {
    if (cutoutCache.has(url)) {
      setSrc(cutoutCache.get(url));
      return undefined;
    }
    let active = true;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      let result = url;
      try {
        const cleaned = buildHorizontalCutout(img);
        if (cleaned) result = cleaned;
      } catch {
        result = url;
      }
      cutoutCache.set(url, result);
      if (active) setSrc(result);
    };
    img.onerror = () => {
      if (active) setSrc(url);
    };
    img.src = url;
    return () => {
      active = false;
    };
  }, [url]);

  return src;
}

const REG_SPECS = [
  {
    category: 'Wheelbase',
    oldVal: '3,600 mm max',
    newVal: '3,400 mm max (−200 mm)',
    detail: 'Shorter chassis improves rotation in tight, low-speed corners.',
  },
  {
    category: 'Overall width',
    oldVal: '2,000 mm',
    newVal: '1,900 mm (−100 mm)',
    detail: 'Narrower track footprint leaves more room for wheel-to-wheel battles.',
  },
  {
    category: 'Floor & aero',
    oldVal: 'Venturi tunnels (ground effect)',
    newVal: 'Simplified floor (−150 mm)',
    detail: 'Cuts downforce by 15–30% and reduces dirty-air wake sensitivity.',
  },
  {
    category: 'Active aero',
    oldVal: 'DRS (rear wing only)',
    newVal: 'Corner Mode / Straight Mode',
    detail: 'Front and rear wing flaps both flatten on straights to cut drag up to 40–55%.',
  },
  {
    category: 'Power unit',
    oldVal: 'ICE + MGU-H + 120 kW MGU-K',
    newVal: '~50/50 split (350 kW MGU-K)',
    detail: 'MGU-H removed; runs on advanced sustainable fuel with Boost & Overtake Modes.',
  },
  {
    category: 'Tyres & weight',
    oldVal: '18 in · ~798 kg min',
    newVal: '18 in · 768 kg target (−30 kg)',
    detail: 'Front tyres 25 mm narrower and rears 30 mm narrower to shed drag and mass.',
  },
];

const FIA_GLOSSARY = [
  {
    term: 'Straight Mode',
    desc: 'Low-drag active aero setting where both front and rear wing flaps open on designated straights regardless of gap to the car ahead.',
  },
  {
    term: 'Corner Mode',
    desc: 'High-downforce active aero setting with closed, steep wing flaps for braking stability and mid-corner grip.',
  },
  {
    term: 'Overtake Mode',
    desc: 'Replaces DRS as the passing aid—drivers within 1.0 s at the detection point unlock extra electrical deployment to attack.',
  },
  {
    term: 'Boost Mode & Recharge',
    desc: 'Driver-controlled maximum ERS button usable offensively or defensively anywhere on track, replenished via braking and lift-off Recharge.',
  },
];

export default function RegCompare() {
  const stageRef = useRef(null);
  const draggingRef = useRef(false);
  const [split, setSplit] = useState(50);

  const img24 = useSmartCutout(IMG_2024);
  const img26 = useSmartCutout(IMG_2026);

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
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h2 className="section-title" style={{ marginBottom: '0.45rem' }}>
            2024 vs 2026 FIA Footprint
          </h2>
          <p className="section-sub" style={{ margin: 0, maxWidth: '62ch' }}>
            Drag the divider to compare the shorter, narrower 2026 chassis (3,400 mm wheelbase, 1,900 mm wide, 150 mm narrower floor) directly over the outgoing ground-effect car.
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

      {/* Interactive Before / After Cutout Slider */}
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
        style={{
          position: 'relative',
          width: '100%',
          height: 'clamp(280px, 42vw, 430px)',
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          background:
            'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(225, 29, 72, 0.12) 0%, rgba(11, 12, 16, 0.96) 72%), #0b0c10',
          cursor: 'ew-resize',
          userSelect: 'none',
          touchAction: 'none',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Subtle technical grid lines */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            pointerEvents: 'none',
          }}
        />

        {/* Centerline dashed axis */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '4%',
            right: '4%',
            top: '50%',
            borderTop: '1px dashed rgba(255, 255, 255, 0.22)',
            pointerEvents: 'none',
          }}
        />

        {/* Base layer: 2026 Car (Right side) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3.25rem clamp(1.5rem, 6vw, 4.5rem)',
          }}
        >
          {img26 && (
            <img
              src={img26}
              alt="2026 Red Bull F1 car top view"
              draggable="false"
              style={{
                maxWidth: '94%',
                maxHeight: '86%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                // Scale slightly tighter to visualise the shorter 2026 footprint
                transform: 'scale(0.94)',
                filter: 'drop-shadow(0 18px 34px rgba(0, 0, 0, 0.72))',
              }}
            />
          )}
        </div>

        {/* Clipped overlay layer: 2024 Car (Left side) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${100 - split}% 0 0)`,
            background:
              'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(148, 163, 184, 0.14) 0%, rgba(11, 12, 16, 0.94) 72%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3.25rem clamp(1.5rem, 6vw, 4.5rem)',
          }}
        >
          {img24 && (
            <img
              src={img24}
              alt="2024 Red Bull F1 car top view"
              draggable="false"
              style={{
                maxWidth: '94%',
                maxHeight: '86%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 34px rgba(0, 0, 0, 0.72))',
              }}
            />
          )}
        </div>

        {/* Corner Labels (clear of the divider line) */}
        <div
          style={{
            position: 'absolute',
            top: '14px',
            left: '16px',
            padding: '0.32rem 0.72rem',
            borderRadius: '999px',
            background: 'rgba(12, 14, 18, 0.82)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: '#f4f4f5',
            pointerEvents: 'none',
          }}
        >
          2022–2025 · Ground effect (DRS)
        </div>

        <div
          style={{
            position: 'absolute',
            top: '14px',
            right: '16px',
            padding: '0.32rem 0.72rem',
            borderRadius: '999px',
            background: 'rgba(24, 10, 14, 0.86)',
            border: '1px solid rgba(225, 29, 72, 0.55)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: '#fda4af',
            pointerEvents: 'none',
          }}
        >
          2026 · Active Aero &amp; 50/50 Hybrid
        </div>

        {/* Bottom Spec Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '16px',
            fontSize: '0.8rem',
            color: '#d4d4d8',
            fontVariantNumeric: 'tabular-nums',
            pointerEvents: 'none',
          }}
        >
          Wheelbase 3,600 mm · Width 2,000 mm
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '16px',
            fontSize: '0.8rem',
            color: '#fda4af',
            fontVariantNumeric: 'tabular-nums',
            pointerEvents: 'none',
          }}
        >
          Wheelbase 3,400 mm · Min weight 768 kg (−30 kg)
        </div>

        {/* Draggable vertical divider + handle */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${split}%`,
            width: '2px',
            transform: 'translateX(-1px)',
            background: '#ffffff',
            boxShadow: '0 0 18px rgba(255, 255, 255, 0.45)',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: '#ffffff',
              color: '#09090b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem',
              fontWeight: 700,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.55)',
            }}
          >
            ↔
          </div>
        </div>
      </div>

      {/* FIA Regulation Specs Grid */}
      <div
        style={{
          marginTop: '1.35rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '0.85rem',
        }}
      >
        {REG_SPECS.map((item) => (
          <div
            key={item.category}
            style={{
              padding: '1rem 1.15rem',
              borderRadius: '10px',
              background: 'rgba(18, 19, 25, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a1a1aa' }}>
              {item.category}
            </div>
            <div style={{ fontSize: '0.86rem', color: '#d4d4d8', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ color: '#a1a1aa' }}>2024:</span> {item.oldVal}
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#fda4af', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ color: '#e11d48' }}>2026:</span> {item.newVal}
            </div>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', lineHeight: 1.45, color: '#a1a1aa' }}>
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Official 2026 FIA Terminology Strip */}
      <div
        style={{
          marginTop: '1.1rem',
          padding: '1.1rem 1.25rem',
          borderRadius: '10px',
          background: 'rgba(12, 13, 18, 0.9)',
          border: '1px solid rgba(225, 29, 72, 0.28)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        {FIA_GLOSSARY.map((g) => (
          <div key={g.term}>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f4f4f5', marginBottom: '0.22rem' }}>
              {g.term}
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.45, color: '#a1a1aa' }}>
              {g.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}