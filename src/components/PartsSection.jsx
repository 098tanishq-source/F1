import React, { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FlipText from './FlipText.jsx';
import SystemMicroLabs from './SystemMicroLabs.jsx';
import './PartsSection.css';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

// Easy-paste no-bug default: uses the crisp built-in forged rim SVG (zero seams, black boxes, or 404s).
// If you later add a full, straight-on, transparent 1:1 PNG at public/parts/rim-full.png, set this to true.
const USE_CUSTOM_RIM_FILE = false;
const RIM_FULL_URL = `${BASE}parts/rim-full.png`;

export const CAR_PARTS = [
  {
    id: 'tires',
    code: '#PT001',
    short: 'Wheels & Tyres',
    title: 'Precision wheels built for extreme load',
    summary:
      'Eighteen-inch forged magnesium rims wrapped in narrower 2026 slicks channel every newton of aero load straight into the asphalt.',
    stat: '18 in rim / Soft, Medium, Hard',
    desc: 'Rim diameter stays 18 inches while tread width trims 25 mm up front and 30 mm at the rear, with teams free to select their wheel supplier.',
    image: `${BASE}parts/tyres.png`,
  },
  {
    id: 'front-wing',
    code: '#PT002',
    short: 'Front Wing',
    title: 'Active multi-element front wing',
    summary:
      'Slices clean air first, kicks front-tyre wake away from the floor, and pivots flat on straights to slash drag.',
    stat: 'Active Corner / Straight Mode',
    desc: 'Under 2026 regulations, front and rear wing flaps switch together between Corner Mode for grip and Straight Mode for lower drag.',
    image: `${BASE}parts/front-wing.png`,
  },
  {
    id: 'rear-wing',
    code: '#PT003',
    short: 'Rear Wing',
    title: 'Low-drag rear wing and Overtake',
    summary:
      'Locks down the rear axle under heavy braking and pairs with Overtake Mode electrical deployment within one second.',
    stat: '1.0 s gap detection rule',
    desc: 'Overtake Mode replaces DRS in 2026 by holding full 350 kW electric deployment to 337 km/h when chasing within a second.',
    image: `${BASE}parts/rear-wing.png`,
  },
  {
    id: 'floor',
    code: '#PT004',
    short: 'Venturi Floor',
    title: 'Shaped underbody venturi tunnels',
    summary:
      'Accelerates air beneath the chassis to create low-pressure suction without the heavy drag penalty of steep wings.',
    stat: 'Ground effect and ride height',
    desc: 'The 2026 floor narrows by 150 mm to cut downforce sensitivity. Run too low and airflow stalls, triggering porpoising.',
    image: `${BASE}parts/floor.png`,
  },
  {
    id: 'power-unit',
    code: '#PT005',
    short: 'Power Unit',
    title: '2026 turbo-hybrid power unit',
    summary:
      'Pairs a 1.6 L turbo V6 with a 350 kW electric motor for a nearly fifty-fifty split without the MGU-H.',
    stat: '400 kW ICE / 350 kW MGU-K',
    desc: 'Braking recharges a 4 MJ usable battery window. Drivers balance boost and harvest modes to avoid clipping mid-straight.',
    image: `${BASE}parts/power-unit.png`,
  },
  {
    id: 'monocoque',
    code: '#PT006',
    short: 'Tub & Halo',
    title: 'Titanium Halo and carbon cell',
    summary:
      'A Grade 5 titanium Halo bolted onto a carbon survival tub built to absorb massive crash loads around the cockpit.',
    stat: '125 kN static load test',
    desc: 'Crush structures stretch impact duration by milliseconds, cutting peak G-force on the driver while the Halo survives two quasi-static 125 kN tests (about 12.75 tonnes-force).',
    image: `${BASE}parts/halo.png`,
  },
];

const ASSEMBLY_LAYERS = [
  { id: 'duct', label: 'Brake duct', partId: 'floor' },
  { id: 'disc', label: 'Carbon disc', partId: 'monocoque' },
  { id: 'barrel', label: 'Magnesium barrel', partId: 'tires' },
  { id: 'rim', label: 'Y-spoke face', partId: 'front-wing' },
  { id: 'nut', label: 'Centre-lock nut', partId: 'rear-wing' },
];

const SPOKE_ANGLES = [0, 72, 144, 216, 288];
const DRILL_ANGLES = Array.from({ length: 24 }, (_, i) => i * 15);
const LUG_STUDS = [
  [215.0, 153.9],
  [239.2, 171.5],
  [248.5, 200.0],
  [239.2, 228.5],
  [215.0, 246.1],
  [185.0, 246.1],
  [160.8, 228.5],
  [151.5, 200.0],
  [160.8, 171.5],
  [185.0, 153.9],
];

function ForgedRimSVG() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bowlId = `${uid}-bowl`;
  const lipId = `${uid}-lip`;
  const litId = `${uid}-lit`;
  const darkId = `${uid}-dark`;

  return (
    <svg viewBox="0 0 400 400" className="rim-svg" aria-hidden="true">
      <defs>
        <radialGradient id={bowlId} cx="44%" cy="40%" r="58%">
          <stop offset="0%" style={{ stopColor: 'var(--px-rim-cavity)' }} />
          <stop offset="68%" style={{ stopColor: 'var(--px-rim-dark)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--px-rim-deep)' }} />
        </radialGradient>
        <linearGradient id={lipId} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--px-rim-hi)' }} />
          <stop offset="28%" style={{ stopColor: 'var(--px-rim-mid)' }} />
          <stop offset="56%" style={{ stopColor: 'var(--px-rim-shade)' }} />
          <stop offset="82%" style={{ stopColor: 'var(--px-rim-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--px-rim-hi)' }} />
        </linearGradient>
        <linearGradient id={litId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--px-rim-hi)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--px-rim-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--px-rim-shade)' }} />
        </linearGradient>
        <linearGradient id={darkId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--px-rim-mid)' }} />
          <stop offset="62%" style={{ stopColor: 'var(--px-rim-shade)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--px-rim-cavity)' }} />
        </linearGradient>
      </defs>

      <circle cx="200" cy="200" r="196" fill={`url(#${lipId})`} />
      <circle cx="200" cy="200" r="184" fill="var(--px-rim-deep)" />
      <circle cx="200" cy="200" r="179" fill={`url(#${bowlId})`} />
      <circle cx="200" cy="200" r="173" fill="none" stroke="var(--px-rim-hi)" strokeWidth="1.2" opacity="0.45" />

      <circle cx="200" cy="200" r="120" fill="none" stroke="var(--px-rotor)" strokeWidth="44" opacity="0.68" />
      <circle cx="200" cy="200" r="142" fill="none" stroke="var(--px-rotor-edge)" strokeWidth="1.4" opacity="0.55" />
      <circle cx="200" cy="200" r="98" fill="none" stroke="var(--px-rotor-edge)" strokeWidth="1.1" opacity="0.45" />
      {DRILL_ANGLES.map((a) => (
        <g key={a} transform={`rotate(${a} 200 200)`}>
          <circle cx="200" cy="69" r="2.2" fill="var(--px-rim-deep)" />
          <circle cx="206" cy="82" r="2.1" fill="var(--px-rim-deep)" />
          <circle cx="195" cy="94" r="1.9" fill="var(--px-rim-deep)" />
        </g>
      ))}

      {SPOKE_ANGLES.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 200 200)`}>
          <polygon points="185.5,145.9 178.4,98.3 135.1,35.3 145.3,31.7 183.4,97.3 190.3,144.9" fill={`url(#${litId})`} />
          <polygon points="190.3,144.9 183.4,97.3 145.3,31.7 152.7,29.4 188.2,96.7 194.6,144.3" fill={`url(#${darkId})`} />
          <polygon points="205.4,144.3 211.8,96.7 247.3,29.4 254.7,31.7 216.6,97.3 209.7,144.9" fill={`url(#${darkId})`} />
          <polygon points="209.7,144.9 216.6,97.3 254.7,31.7 264.9,35.3 221.6,98.3 214.5,145.9" fill={`url(#${litId})`} />
          <polygon points="191.6,146.7 189.3,118.7 200.0,112.0 210.7,118.7 208.4,146.7" fill={`url(#${darkId})`} />
          <circle cx="200" cy="134" r="4.6" fill="var(--px-rim-deep)" stroke="var(--px-rim-hi)" strokeWidth="0.9" opacity="0.88" />
        </g>
      ))}

      <circle cx="298.7" cy="64.1" r="3.6" fill="var(--px-accent)" stroke="var(--px-rim-hi)" strokeWidth="1" />
      <circle cx="200" cy="200" r="57" fill={`url(#${lipId})`} />
      <circle cx="200" cy="200" r="45" fill="var(--px-rim-deep)" />
      {LUG_STUDS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill="var(--px-rim-deep)" stroke="var(--px-rim-hi)" strokeWidth="0.6" opacity="0.78" />
      ))}

      <polygon
        points="216.5,171.42 233.0,200.0 216.5,228.58 183.5,228.58 167.0,200.0 183.5,171.42"
        fill="var(--px-accent)"
        stroke="var(--px-rim-hi)"
        strokeWidth="1.5"
        strokeOpacity="0.72"
      />
      <circle cx="200" cy="200" r="19" fill="var(--px-rim-deep)" stroke="var(--px-rim-mid)" strokeWidth="2.1" />
      <circle cx="200" cy="200" r="9.5" fill={`url(#${lipId})`} />
    </svg>
  );
}

function RimVisual({ alt = 'Forged magnesium Formula 1 wheel rim', decorative = false }) {
  const [failed, setFailed] = useState(false);

  if (!USE_CUSTOM_RIM_FILE || failed) {
    return <ForgedRimSVG />;
  }

  return (
    <img
      src={RIM_FULL_URL}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      onError={() => setFailed(true)}
      className="rim-full-img"
      draggable="false"
    />
  );
}

function PartFallbackVisual({ id, code }) {
  return (
    <svg viewBox="0 0 560 360" aria-hidden="true">
      <rect x="0" y="0" width="560" height="360" fill="var(--px-surface)" />
      <g stroke="var(--px-wire)" strokeWidth="1">
        <line x1="0" y1="90" x2="560" y2="90" />
        <line x1="0" y1="180" x2="560" y2="180" />
        <line x1="0" y1="270" x2="560" y2="270" />
        <line x1="140" y1="0" x2="140" y2="360" />
        <line x1="280" y1="0" x2="280" y2="360" />
        <line x1="420" y1="0" x2="420" y2="360" />
      </g>
      <text x="26" y="330" fill="var(--px-muted)" fontSize="13">
        {id.toUpperCase()} {code}
      </text>
    </svg>
  );
}

function PartPhoto({ part }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [part.image]);

  if (failed) return <PartFallbackVisual id={part.id} code={part.code} />;

  return (
    <img
      src={part.image}
      alt={part.title}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}

function ExplodedWheelAssembly({ onSelectPart, autoSpin }) {
  return (
    <div className="asm-scroll-wrap">
      <div className="asm-stage" role="group" aria-label="Exploded Formula 1 wheel assembly">
        <div className="asm-axis" aria-hidden="true" />
        {ASSEMBLY_LAYERS.map((layer) => (
          <button
            key={layer.id}
            type="button"
            className={`asm-layer is-${layer.id}`}
            onClick={() => onSelectPart(layer.partId)}
          >
            <span className="asm-label">{layer.label}</span>
            <span className="asm-stem" aria-hidden="true" />
            <div className="asm-piece">
              {layer.id === 'duct' && (
                <div className="asm-duct" aria-hidden="true">
                  <div className="asm-duct-inner" />
                </div>
              )}
              {layer.id === 'disc' && (
                <div className="asm-disc" aria-hidden="true">
                  <div className="asm-disc-hat" />
                </div>
              )}
              {layer.id === 'barrel' && (
                <div className="asm-barrel" aria-hidden="true">
                  <span className="asm-barrel-cap is-back" />
                  <span className="asm-barrel-cap is-front" />
                </div>
              )}
              {layer.id === 'rim' && (
                <div className="asm-rim-tilt">
                  <div className={`rim-spin-inner${autoSpin ? ' is-spinning-slow' : ''}`}>
                    <RimVisual alt="Y-spoke forged wheel face" />
                  </div>
                </div>
              )}
              {layer.id === 'nut' && (
                <div className="asm-nut" aria-hidden="true">
                  <span className="asm-nut-face" />
                </div>
              )}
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
  const calUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const calGradId = `${calUid}-cal`;

  const [activeIdx, setActiveIdx] = useState(0);
  const [drawerId, setDrawerId] = useState(null);
  const [autoSpin, setAutoSpin] = useState(true);

  const drawerPart = CAR_PARTS.find((p) => p.id === drawerId) || null;
  const activePart = CAR_PARTS[activeIdx] || CAR_PARTS[0];

  useEffect(() => {
    if (onDrawerChange) onDrawerChange(Boolean(drawerPart));
    if (!drawerPart) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerPart, onDrawerChange]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 901px)', () => {
        // Rotate the sticky left rim smoothly across the ENTIRE Parts section
        if (rimScrollRef.current && gridRef.current) {
          gsap.fromTo(
            rimScrollRef.current,
            { rotate: 0 },
            {
              rotate: 720,
              ease: 'none',
              transformOrigin: '50% 50%',
              scrollTrigger: {
                trigger: gridRef.current,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.45,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  if (progressBarRef.current) {
                    progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress)})`;
                  }
                },
              },
            }
          );
        }

        // Subtle watermark glide inside the opening Forged Magnesium beat
        gsap.fromTo(
          '.parts-watermark',
          { xPercent: 6, opacity: 0.035 },
          {
            xPercent: -4,
            opacity: 0.095,
            ease: 'none',
            scrollTrigger: {
              trigger: '.parts-intro-beat',
              start: 'top 90%',
              end: 'bottom 20%',
              scrub: 0.5,
            },
          }
        );

        // Track which flowing part card is centered to update the bottom-left 01..06 indicator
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

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const jumpToPart = (idx) => {
    setActiveIdx(idx);
    const el = document.getElementById(`part-item-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section id="systems" ref={sectionRef} className="parts-expo">
      <div ref={gridRef} className="parts-sticky-grid">
        {/* Sticky Left Column: Exact left-cropped rotating rim locked the whole scroll */}
        <div className="parts-rim-col">
          <div className="parts-rim-sticky">
            <button
              type="button"
              className="rim-stage-btn"
              onClick={() => setAutoSpin((s) => !s)}
              aria-pressed={autoSpin}
              aria-label={autoSpin ? 'Pause rim rotation' : 'Resume rim rotation'}
              title={autoSpin ? 'Click to pause idle spin (scroll still rotates)' : 'Click to resume spin'}
            >
              <svg viewBox="0 0 400 400" className="rim-caliper-arc" aria-hidden="true">
                <defs>
                  <linearGradient id={calGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'var(--px-accent)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--px-caliper-dark)' }} />
                  </linearGradient>
                </defs>
                <path
                  d="M 314.9 116.5 A 142 142 0 0 1 314.9 283.5 L 279.7 249.8 A 94 94 0 0 0 279.7 150.2 Z"
                  fill={`url(#${calGradId})`}
                  opacity="0.94"
                />
              </svg>

              <div ref={rimScrollRef} className="rim-scroll-rotator">
                <div className={`rim-spin-inner${autoSpin ? ' is-spinning' : ''}`}>
                  <RimVisual />
                </div>
              </div>

              <span className="rim-static-glint" aria-hidden="true" />
            </button>

            <div className="parts-rim-controls">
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
                <button
                  type="button"
                  className="parts-spin-toggle"
                  onClick={() => setAutoSpin((s) => !s)}
                >
                  {autoSpin ? 'Pause spin' : 'Resume spin'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Flowing Column: Specs -> All 6 Parts -> Exploded Assembly */}
        <div className="parts-flow-col">
          <div className="parts-flow-inner">
            <div className="parts-intro-beat">
              <p className="parts-watermark" aria-hidden="true">
                125 kN
              </p>
              <div className="parts-intro-copy">
                <h2 className="parts-material-heading">
                  Forged magnesium and Grade 5 titanium
                </h2>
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
                  <button
                    type="button"
                    className="parts-action-btn flip-trigger"
                    onClick={() => setDrawerId('monocoque')}
                  >
                    <FlipText>Test crash load</FlipText>
                  </button>
                  <button
                    type="button"
                    className="parts-spin-toggle"
                    onClick={() => setAutoSpin((s) => !s)}
                  >
                    {autoSpin ? 'Pause spin' : 'Resume spin'}
                  </button>
                </div>
              </div>
            </div>

            {CAR_PARTS.map((part, idx) => (
              <article
                key={part.id}
                id={`part-item-${idx}`}
                className={`parts-flow-card parts-flow-card-${idx}`}
              >
                <div className="parts-flow-meta">
                  <span className="parts-flow-num">
                    {`0${idx + 1} / 0${CAR_PARTS.length}`}
                  </span>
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
                  <button
                    type="button"
                    className="parts-action-btn flip-trigger"
                    onClick={() => setDrawerId(part.id)}
                  >
                    <FlipText>Inspect live lab</FlipText>
                  </button>
                </div>
              </article>
            ))}

            <div className="parts-assembly-beat">
              <h3 className="parts-assembly-heading">
                Detailed assembly built layer by layer
              </h3>
              <ExplodedWheelAssembly
                onSelectPart={(id) => setDrawerId(id)}
                autoSpin={autoSpin}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Slide-over Live Lab Drawer (data-lenis-prevent restores native wheel scrolling inside) */}
      <div
        className={`part-drawer-backdrop${drawerPart ? ' is-open' : ''}`}
        onClick={() => setDrawerId(null)}
        aria-hidden={!drawerPart}
      >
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
                <div className={`rim-spin-inner${autoSpin ? ' is-spinning-slow' : ''}`}>
                  <RimVisual decorative />
                </div>
              </div>

              <div className="part-drawer-top">
                <span className="part-drawer-code">{drawerPart.code}</span>
                <button
                  type="button"
                  className="part-close-btn flip-trigger"
                  onClick={() => setDrawerId(null)}
                >
                  <FlipText>Close</FlipText>
                </button>
              </div>

              <div className="part-drawer-media">
                <PartPhoto part={drawerPart} />
              </div>

              <p className="part-drawer-stat">{drawerPart.stat}</p>
              <h3 className="part-drawer-title">{drawerPart.title}</h3>
              <p className="part-drawer-desc">{drawerPart.desc}</p>

              <SystemMicroLabs
                subId={drawerPart.id}
                setup={setup}
                onChangeSetup={onChangeSetup}
              />
            </>
          )}
        </aside>
      </div>
    </section>
  );
}