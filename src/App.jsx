import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WindTunnel from './WindTunnel.jsx';
import TimelineSection from './components/TimelineSection.jsx';
import LegendsArchive from './components/LegendsArchive.jsx';
import FlipText from './components/FlipText.jsx';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const LEGENDS = [
  {
    id: 'senna',
    num: '01 / 03',
    short: '01',
    name: 'Ayrton Senna',
    car: 'McLaren MP4/4 (1988)',
    titles: '3x World Champion',
    desc: 'Throttle-blipping mid-corner to keep the turbo spooled and unmatched precision on wet tarmac.',
    image: `${BASE}AS.jpg`,
    pos: '50% 18%',
  },
  {
    id: 'schumacher',
    num: '02 / 03',
    short: '02',
    name: 'Michael Schumacher',
    car: 'Ferrari F2004 (2004)',
    titles: '7x World Champion',
    desc: 'Relentless consistency, late braking, and turning an entire race team into an engineering machine.',
    image: `${BASE}MS.jpg`,
    pos: '50% 48%',
  },
  {
    id: 'hamilton',
    num: '03 / 03',
    short: '03',
    name: 'Lewis Hamilton',
    car: 'Mercedes W11 (2020)',
    titles: '7x World Champion',
    desc: 'Mastery of tyre management, braking modulation, and hybrid-era energy deployment.',
    image: `${BASE}HL.jpg`,
    pos: '50% 76%',
  },
];

const SUBSYSTEMS = [
  {
    id: 'front-wing',
    title: 'Front Wing',
    stat: '35% of total downforce',
    share: 35,
    desc: 'Slices clean air first and guides turbulent wheel wake away from the floor.',
    bg: `${BASE}AS.jpg`,
    pos: '50% 35%',
  },
  {
    id: 'rear-wing',
    title: 'Rear Wing and DRS',
    stat: '+14 km/h straight-line gain',
    share: 62,
    desc: 'Anchors the rear axle through fast turns. Opening the DRS flap stalls the wing to shed drag.',
    bg: `${BASE}MS.jpg`,
    pos: '50% 52%',
  },
  {
    id: 'floor',
    title: 'Venturi Floor',
    stat: '60% of modern grip',
    share: 60,
    desc: 'Shaped tunnels accelerate air under the chassis, creating low-pressure suction onto the track.',
    bg: `${BASE}HL.jpg`,
    pos: '50% 70%',
  },
  {
    id: 'power-unit',
    title: 'Hybrid Power Unit',
    stat: 'Around 1,000 HP combined',
    share: 88,
    desc: 'A 1.6L V6 turbo paired with electric motor-generators recovering braking and exhaust energy.',
    bg: `${BASE}AS.jpg`,
    pos: '50% 24%',
  },
  {
    id: 'tires',
    title: 'Slick Compounds',
    stat: 'Up to 5G cornering load',
    share: 74,
    desc: 'Soft rubber peaks for one qualifying lap. Hard rubber endures long stints at lower peak grip.',
    bg: `${BASE}MS.jpg`,
    pos: '50% 42%',
  },
  {
    id: 'monocoque',
    title: 'Carbon Tub and Halo',
    stat: '12+ tonnes static load',
    share: 96,
    desc: 'A titanium Halo and carbon-fiber survival cell built to absorb heavy impacts around the driver.',
    bg: `${BASE}HL.jpg`,
    pos: '50% 74%',
  },
];

const HERO_WORDS_1 = ['We', 'do', 'not', 'just', 'drive', 'fast.'];
const HERO_WORDS_2 = ['We', 'bend', 'air.'];
const TEAMS = ['McLaren', 'Ferrari', 'Mercedes', 'Red Bull', 'Lotus', 'Williams'];
const LEGEND_STOPS = [0.04, 0.5, 0.96];

export default function App() {
  const rootRef = useRef(null);
  const legendZoneRef = useRef(null);
  const lenisRef = useRef(null);
  const railRef = useRef(null);
  const progressBarRef = useRef(null);
  const activeLegendRef = useRef(0);

  const [scrolled, setScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [activeLegend, setActiveLegend] = useState(0);
  const [archiveDriver, setArchiveDriver] = useState('senna');
  const [activeSub, setActiveSub] = useState(0);

  useEffect(() => {
    let mounted = true;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });

    let lenis = null;
    const raf = (time) => lenis?.raf(time * 1000);

    if (!prefersReduced) {
      lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      // Top viewport scroll rail
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (railRef.current) {
            railRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });

      // 1. Hero entrance + gentle scroll parallax
      const heroIntro = gsap.timeline({ defaults: { ease: 'power4.out' } });
      heroIntro
        .fromTo('.hero-bg-img', { scale: 1.18 }, { scale: 1.03, duration: 1.5, ease: 'power3.out' }, 0)
        .fromTo('.hero-word', { yPercent: 112 }, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0.08)
        .fromTo('.hero-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power3.inOut' }, 0.34);

      gsap.to('.hero-media', {
        scale: 1.18,
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hero-content', {
        yPercent: -14,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // 2. Desktop sticky Legends stage: next photo expands cleanly from the exact center square (no side thumbnail)
      mm.add('(min-width: 901px)', () => {
        gsap.set('.legend-layer-1, .legend-layer-2', {
          opacity: 0,
          scale: 0.34,
          force3D: true,
        });

        const legendTl = gsap.timeline({
          scrollTrigger: {
            trigger: legendZoneRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
              }
              const next = self.progress < 0.34 ? 0 : self.progress < 0.72 ? 1 : 2;
              if (next !== activeLegendRef.current) {
                activeLegendRef.current = next;
                setActiveLegend(next);
              }
            },
          },
        });

        legendTl
          // Hold Senna (0 -> 0.14)
          .fromTo('.legend-layer-0 .legend-img', { scale: 1.08 }, { scale: 1.0, duration: 0.14, ease: 'none' }, 0)
          // Schumacher pops from exact center square & fills frame (0.14 -> 0.42)
          .to('.legend-layer-0 .legend-img', { scale: 1.12, duration: 0.28, ease: 'none' }, 0.14)
          .to('.legend-layer-1', { opacity: 1, duration: 0.04, ease: 'none' }, 0.14)
          .to('.legend-layer-1', { scale: 1.0, duration: 0.26, ease: 'none' }, 0.16)
          .fromTo('.legend-layer-1 .legend-img', { scale: 1.28 }, { scale: 1.0, duration: 0.26, ease: 'none' }, 0.16)
          .to('.legends-bg-0', { opacity: 0, duration: 0.24, ease: 'none' }, 0.16)
          .to('.legends-bg-1', { opacity: 0.5, duration: 0.24, ease: 'none' }, 0.16)
          .to('.legend-copy-0', { opacity: 0, y: -28, duration: 0.12, ease: 'none' }, 0.16)
          .fromTo('.legend-copy-1', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.12, ease: 'none' }, 0.28)
          // Hold Schumacher (0.42 -> 0.58)
          // Hamilton pops from exact center square & fills frame (0.58 -> 0.86)
          .to('.legend-layer-1 .legend-img', { scale: 1.12, duration: 0.28, ease: 'none' }, 0.58)
          .to('.legend-layer-2', { opacity: 1, duration: 0.04, ease: 'none' }, 0.58)
          .to('.legend-layer-2', { scale: 1.0, duration: 0.26, ease: 'none' }, 0.6)
          .fromTo('.legend-layer-2 .legend-img', { scale: 1.28 }, { scale: 1.0, duration: 0.26, ease: 'none' }, 0.6)
          .to('.legends-bg-1', { opacity: 0, duration: 0.24, ease: 'none' }, 0.6)
          .to('.legends-bg-2', { opacity: 0.5, duration: 0.24, ease: 'none' }, 0.6)
          .to('.legend-copy-1', { opacity: 0, y: -28, duration: 0.12, ease: 'none' }, 0.6)
          .fromTo('.legend-copy-2', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.12, ease: 'none' }, 0.72)
          // Hold Hamilton (0.86 -> 1.0)
          .to('.legend-layer-2 .legend-img', { scale: 1.05, duration: 0.14, ease: 'none' }, 0.86);
      });

      // 3. Closing horizontal split + subtle zoom settle
      gsap.fromTo(
        '.closing-bg',
        { scale: 1.18 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#closing',
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.split-left',
        { xPercent: -14, opacity: 0.45 },
        {
          xPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#closing',
            start: 'top 92%',
            end: 'top 38%',
            scrub: 0.4,
          },
        }
      );

      gsap.fromTo(
        '.split-right',
        { xPercent: 14, opacity: 0.45 },
        {
          xPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#closing',
            start: 'top 92%',
            end: 'top 38%',
            scrub: 0.4,
          },
        }
      );
    }, rootRef);

    const refreshId = setTimeout(() => {
      if (mounted) ScrollTrigger.refresh();
    }, 200);
    document.fonts?.ready.then(() => {
      if (mounted) ScrollTrigger.refresh();
    });

    return () => {
      mounted = false;
      clearTimeout(refreshId);
      window.removeEventListener('scroll', onScroll);
      mm.revert();
      ctx.revert();
      if (lenis) {
        gsap.ticker.remove(raf);
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (navOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [navOpen]);

  const scrollTo = (id) => {
    setNavOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top);
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const openDriverArchive = (driverId) => {
    setArchiveDriver(driverId);
    scrollTo('legends-archive');
  };

  const jumpToLegend = (idx) => {
    const zone = legendZoneRef.current;
    if (zone && window.innerWidth > 900) {
      const maxScroll = Math.max(0, zone.offsetHeight - window.innerHeight);
      const top = zone.getBoundingClientRect().top + window.scrollY;
      const targetY = top + maxScroll * LEGEND_STOPS[idx];
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }
    setActiveLegend(idx);
  };

  const currentSub = SUBSYSTEMS[activeSub];

  return (
    <div ref={rootRef}>
      <div className="scroll-rail" aria-hidden="true">
        <div ref={railRef} className="scroll-rail-fill" />
      </div>

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <a
          href="#hero"
          className="brand flip-trigger"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('hero');
          }}
        >
          <FlipText>F1 Atelier</FlipText>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <button
            type="button"
            className="nav-link flip-trigger"
            onClick={() => scrollTo('legends-stage')}
          >
            <FlipText>Legends</FlipText>
          </button>
          <button
            type="button"
            className="nav-link flip-trigger"
            onClick={() => scrollTo('wind-tunnel')}
          >
            <FlipText>Wind Tunnel</FlipText>
          </button>
          <button
            type="button"
            className="nav-link flip-trigger"
            onClick={() => scrollTo('systems')}
          >
            <FlipText>Systems</FlipText>
          </button>
          <button
            type="button"
            className="nav-link flip-trigger"
            onClick={() => scrollTo('eras')}
          >
            <FlipText>Eras</FlipText>
          </button>
        </nav>

        <button
          type="button"
          className="btn-glow nav-menu-btn"
          aria-expanded={navOpen}
          aria-controls="site-drawer"
          onClick={() => setNavOpen((v) => !v)}
        >
          <span className="btn-face-clip">
            <FlipText>{navOpen ? 'Close' : 'Navigate'}</FlipText>
          </span>
        </button>
      </header>

      <div
        id="site-drawer"
        className={`nav-drawer-backdrop${navOpen ? ' is-open' : ''}`}
        onClick={() => setNavOpen(false)}
      >
        <aside
          className="nav-drawer"
          onClick={(e) => e.stopPropagation()}
          aria-label="Full navigation"
        >
          <div className="drawer-group">
            <p className="drawer-heading">Explore</p>
            <button type="button" className="drawer-link flip-trigger" onClick={() => scrollTo('hero')}>
              <FlipText>Opening stage</FlipText>
            </button>
            <button type="button" className="drawer-link flip-trigger" onClick={() => scrollTo('legends-stage')}>
              <FlipText>Legends showcase</FlipText>
            </button>
            <button type="button" className="drawer-link flip-trigger" onClick={() => scrollTo('wind-tunnel')}>
              <FlipText>Wind tunnel lab</FlipText>
            </button>
            <button type="button" className="drawer-link flip-trigger" onClick={() => scrollTo('systems')}>
              <FlipText>Car subsystems</FlipText>
            </button>
            <button type="button" className="drawer-link flip-trigger" onClick={() => scrollTo('eras')}>
              <FlipText>Eras timeline</FlipText>
            </button>
          </div>

          <div className="drawer-group drawer-group-sep">
            <p className="drawer-heading">Driver archives</p>
            <button
              type="button"
              className="drawer-link flip-trigger"
              onClick={() => openDriverArchive('senna')}
            >
              <FlipText>Ayrton Senna</FlipText>
            </button>
            <button
              type="button"
              className="drawer-link flip-trigger"
              onClick={() => openDriverArchive('schumacher')}
            >
              <FlipText>Michael Schumacher</FlipText>
            </button>
            <button
              type="button"
              className="drawer-link flip-trigger"
              onClick={() => openDriverArchive('hamilton')}
            >
              <FlipText>Lewis Hamilton</FlipText>
            </button>
          </div>
        </aside>
      </div>

      {/* Full-bleed Hero */}
      <section id="hero" className="hero">
        <div className="hero-media">
          <img
            src={`${BASE}AS.jpg`}
            alt="Ayrton Senna in McLaren race suit"
            className="hero-bg-img"
            onLoad={() => ScrollTrigger.refresh()}
          />
        </div>
        <div className="hero-scrim" />

        <div className="hero-content">
          <h1 className="hero-title">
            {HERO_WORDS_1.map((word, idx) => (
              <React.Fragment key={`w1-${word}`}>
                <span className="reveal-mask">
                  <span className="hero-word">{word}</span>
                </span>
                {idx < HERO_WORDS_1.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
            <br />
            {HERO_WORDS_2.map((word, idx) => (
              <React.Fragment key={`w2-${word}`}>
                <span className="reveal-mask">
                  <span className="hero-word hero-accent">{word}</span>
                </span>
                {idx < HERO_WORDS_2.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </h1>

          <div className="hero-rule" aria-hidden="true" />

          <div className="hero-footer">
            <p className="hero-copy">
              An interactive guide to Formula 1 aerodynamics, systems, and the drivers who pushed them to the limit.
            </p>
            <button
              type="button"
              className="btn-glow btn-light"
              onClick={() => scrollTo('legends-stage')}
            >
              <span className="btn-face-clip">
                <FlipText>Explore drivers</FlipText>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Constructors marquee */}
      <div className="marquee-strip" aria-label="Iconic constructors">
        <div className="marquee-track">
          {[...TEAMS, ...TEAMS, ...TEAMS, ...TEAMS].map((team, idx) => (
            <span key={`${team}-${idx}`} className="marquee-item">
              {team}
            </span>
          ))}
        </div>
      </div>

      {/* Sticky 01 / 03 Legends stage: middle-square arrival ONLY (no side box, no pin-spacer gaps) */}
      <section id="legends-stage" ref={legendZoneRef} className="legends-scroll-zone">
        <div className="legends-sticky">
          {LEGENDS.map((item, idx) => (
            <img
              key={`bg-${item.id}`}
              src={item.image}
              alt=""
              aria-hidden="true"
              style={{ objectPosition: item.pos }}
              className={`legends-bg legends-bg-${idx}${idx === activeLegend ? ' is-active' : ''}`}
            />
          ))}
          <div className="legends-scrim" />

          <div className="legends-grid">
            <div className="legend-media-col">
              <div className="legend-frame">
                {LEGENDS.map((item, idx) => (
                  <div
                    key={`fg-${item.id}`}
                    style={{ zIndex: idx + 1 }}
                    className={`legend-layer legend-layer-${idx}${idx === activeLegend ? ' is-active' : ''}`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ objectPosition: item.pos }}
                      onLoad={() => ScrollTrigger.refresh()}
                      className="legend-img"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="legend-copy-stack">
              {LEGENDS.map((item, idx) => (
                <div
                  key={`copy-${item.id}`}
                  className={`legend-copy legend-copy-${idx}${idx === activeLegend ? ' is-active' : ''}`}
                >
                  <p className="legend-counter tabular">{item.num}</p>
                  <h2 className="legend-name">{item.name}</h2>
                  <p className="legend-meta">
                    {item.car} — {item.titles}
                  </p>
                  <p className="legend-desc">{item.desc}</p>
                  <button
                    type="button"
                    className="btn-glow btn-atelier"
                    onClick={() => openDriverArchive(item.id)}
                  >
                    <span className="btn-face-clip">
                      <FlipText>Career record</FlipText>
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="legend-controls">
            <div className="legend-jump-row">
              {LEGENDS.map((item, idx) => (
                <button
                  type="button"
                  key={`jump-${item.short}`}
                  onClick={() => jumpToLegend(idx)}
                  className={`legend-jump-btn flip-trigger tabular${idx === activeLegend ? ' is-active' : ''}`}
                >
                  <FlipText>{item.short}</FlipText>
                </button>
              ))}
            </div>
            <div className="legend-progress">
              <div ref={progressBarRef} className="legend-progress-fill" />
            </div>
          </div>
        </div>
      </section>

      <LegendsArchive activeId={archiveDriver} onSelect={setArchiveDriver} />

      <div className="tunnel-band">
        <WindTunnel />
      </div>

      <section id="systems" className="systems-band">
        <div className="section-wrap">
          <div className="systems-head">
            <h2 className="section-title">Every surface has intent.</h2>
            <p className="section-sub">
              Select a subsystem to inspect how it contributes to lap time.
            </p>
          </div>

          <div className="systems-grid">
            <div className="systems-list">
              <div
                className="systems-rail-indicator"
                style={{ transform: `translateY(${activeSub * 100}%)` }}
                aria-hidden="true"
              />
              {SUBSYSTEMS.map((sub, i) => (
                <button
                  type="button"
                  key={sub.id}
                  onClick={() => setActiveSub(i)}
                  className={`systems-item flip-trigger${activeSub === i ? ' is-active' : ''}`}
                >
                  <FlipText>{sub.title}</FlipText>
                  <span className="systems-item-idx tabular">
                    <FlipText>{activeSub === i ? 'Active' : `0${i + 1}`}</FlipText>
                  </span>
                </button>
              ))}
            </div>

            <div className="systems-detail">
              <img
                key={`sub-bg-${currentSub.id}`}
                src={currentSub.bg}
                alt=""
                aria-hidden="true"
                style={{ objectPosition: currentSub.pos }}
                className="systems-detail-bg"
              />
              <div className="systems-detail-scrim" />

              <div key={currentSub.id} className="systems-detail-inner">
                <p className="systems-stat tabular">{currentSub.stat}</p>
                <h3 className="systems-detail-title">{currentSub.title}</h3>
                <p className="systems-detail-desc">{currentSub.desc}</p>

                <div className="systems-meter">
                  <div className="systems-meter-track">
                    <div
                      className="systems-meter-fill"
                      style={{ transform: `scaleX(${currentSub.share / 100})` }}
                    />
                  </div>
                  <p className="systems-detail-foot tabular">
                    Subsystem {activeSub + 1} of {SUBSYSTEMS.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div id="eras">
        <TimelineSection />
      </div>

      <section id="closing" className="closing-section">
        <img
          src={`${BASE}MS.jpg`}
          alt="Michael Schumacher celebrating"
          className="closing-bg"
        />
        <div className="closing-scrim" />
        <div className="closing-inner">
          <h2 className="closing-title">
            <span className="split-left">Ordinary</span>{' '}
            <span className="split-right">ends here.</span>
          </h2>
          <p className="closing-copy">
            Built for the Hack Club Explorables Challenge with React, SVG, Canvas, GSAP, and Lenis.
          </p>
          <button
            type="button"
            className="btn-glow btn-outline"
            onClick={() =>
              lenisRef.current
                ? lenisRef.current.scrollTo(0)
                : window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          >
            <span className="btn-face-clip">
              <FlipText>Back to top</FlipText>
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}