import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WindTunnel from './WindTunnel.jsx';
import TimelineSection from './components/TimelineSection.jsx';
import LegendsArchive, { LEGEND_RECORDS } from './components/LegendsArchive.jsx';
import FlipText from './components/FlipText.jsx';
import DriverPortrait from './components/DriverPortrait.jsx';
import ReactionTimerSection from './components/ReactionTimerSection.jsx';
import PartsSection from './components/PartsSection.jsx';
import PitWallSim from './components/PitWallSim.jsx';
import HotlapGame from './components/HotlapGame.jsx';
import { useCarSetup } from './useCarSetup.js';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const HERO_WORDS_1 = ['We', 'do', 'not', 'just', 'drive', 'fast.'];
const HERO_WORDS_2 = ['We', 'bend', 'air.'];
const TEAMS = ['McLaren', 'Ferrari', 'Mercedes', 'Red Bull', 'Lotus', 'Williams'];
const COUNT_TOTAL = LEGEND_RECORDS.length;

export default function App() {
  const { setup, updateSetup, markSolved } = useCarSetup();

  const rootRef = useRef(null);
  const legendZoneRef = useRef(null);
  const lenisRef = useRef(null);
  const railRef = useRef(null);
  const progressBarRef = useRef(null);
  const activeLegendRef = useRef(0);
  const mountedRef = useRef(true);
  const refreshTimerRef = useRef(null);

  const [scrolled, setScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [partDrawerOpen, setPartDrawerOpen] = useState(false);
  const [activeLegend, setActiveLegend] = useState(0);
  const [archiveDriver, setArchiveDriver] = useState('senna');
  const [showDock, setShowDock] = useState(true);

  const scheduleRefresh = useCallback(() => {
    clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => {
      if (mountedRef.current) ScrollTrigger.refresh();
    }, 120);
  }, []);

  const handleDrawerToggle = useCallback((isOpen) => {
    setPartDrawerOpen(isOpen);
  }, []);

  const handleBlindSolved = useCallback(() => {
    markSolved('blindTelemetry');
  }, [markSolved]);

  const handlePitWallWin = useCallback(() => {
    markSolved('pitWallWin');
  }, [markSolved]);

  const handleCompoundChange = useCallback(
    (compound) => {
      updateSetup({ compound });
    },
    [updateSetup]
  );

  // Clear any stale overflow locks left behind by hot reloads
  useEffect(() => {
    document.body.style.overflow = '';
    document.documentElement.classList.remove('lenis-stopped');
  }, []);

  // Main Lenis + GSAP choreography (single ticker loop via autoRaf: false)
  useEffect(() => {
    mountedRef.current = true;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });

    let lenis = null;
    const raf = (time) => lenis?.raf(time * 1000);

    if (!prefersReduced) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false,
        stopInertiaOnNavigate: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (railRef.current) {
            railRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });

      const heroIntro = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
      heroIntro
        .fromTo('.hero-loader-fill', { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0)
        .fromTo(
          '.hero-portal-frame',
          { clipPath: 'inset(18% 22% 18% 22%)' },
          { clipPath: 'inset(10% 13% 10% 13%)', duration: 0.72, ease: 'power3.out' },
          0.1
        )
        .fromTo('.hero-bg-img', { scale: 1.24 }, { scale: 1.04, duration: 1.65, ease: 'power3.out' }, 0.08)
        .to('.hero-portal-frame', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power4.inOut' }, 0.86)
        .to('.hero-loader-track', { opacity: 0, duration: 0.3 }, 1.25)
        .fromTo('.hero-word', { yPercent: 112 }, { yPercent: 0, duration: 0.95, stagger: 0.06, ease: 'power4.out' }, 0.52)
        .fromTo('.hero-footer', { y: 18, opacity: 0.25 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 0.95);

      gsap.to('.hero-media', {
        scale: 1.15,
        yPercent: 9,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.to('.hero-content', {
        yPercent: -12,
        opacity: 0.28,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      mm.add('(min-width: 901px)', () => {
        ScrollTrigger.create({
          trigger: legendZoneRef.current,
          start: 'top top',
          end: 'bottom bottom',
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
            }
          },
        });

        LEGEND_RECORDS.forEach((_, i) => {
          if (i === 0) {
            gsap.set(`.legend-layer-${i}`, { opacity: 1, scale: 1 });
            gsap.set(`.legend-layer-${i} .legend-media-inner`, { scale: 1 });
            gsap.set(`.legends-bg-${i}`, { opacity: 0.48 });
          } else {
            gsap.set(`.legend-layer-${i}`, { opacity: 0, scale: 0.44 });
            gsap.set(`.legend-layer-${i} .legend-media-inner`, { scale: 1.24 });
            gsap.set(`.legends-bg-${i}`, { opacity: 0 });
          }

          ScrollTrigger.create({
            trigger: `.legend-flow-${i}`,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => {
              if (activeLegendRef.current !== i) {
                activeLegendRef.current = i;
                setActiveLegend(i);
              }
            },
            onEnterBack: () => {
              if (activeLegendRef.current !== i) {
                activeLegendRef.current = i;
                setActiveLegend(i);
              }
            },
          });

          if (i === 0) return;

          const emergeTl = gsap.timeline({
            scrollTrigger: {
              trigger: `.legend-flow-${i}`,
              start: 'top 88%',
              end: 'top 28%',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          });

          emergeTl
            .fromTo(`.legend-layer-${i - 1} .legend-media-inner`, { scale: 1 }, { scale: 1.12, ease: 'none', duration: 1, immediateRender: false }, 0)
            .fromTo(`.legend-layer-${i}`, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.16, immediateRender: false }, 0)
            .fromTo(`.legend-layer-${i}`, { scale: 0.44 }, { scale: 1, ease: 'none', duration: 1, immediateRender: false }, 0)
            .fromTo(`.legend-layer-${i} .legend-media-inner`, { scale: 1.24 }, { scale: 1, ease: 'none', duration: 1, immediateRender: false }, 0)
            .fromTo(`.legends-bg-${i - 1}`, { opacity: 0.48 }, { opacity: 0, ease: 'none', duration: 0.88, immediateRender: false }, 0.08)
            .fromTo(`.legends-bg-${i}`, { opacity: 0 }, { opacity: 0.48, ease: 'none', duration: 0.88, immediateRender: false }, 0.08);
        });
      });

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
            invalidateOnRefresh: true,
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
            invalidateOnRefresh: true,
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
            invalidateOnRefresh: true,
          },
        }
      );
    }, rootRef);

    scheduleRefresh();
    document.fonts?.ready.then(() => {
      if (mountedRef.current) ScrollTrigger.refresh();
    });

    return () => {
      mountedRef.current = false;
      clearTimeout(refreshTimerRef.current);
      window.removeEventListener('scroll', onScroll);
      mm.revert();
      ctx.revert();
      document.body.style.overflow = '';
      document.documentElement.classList.remove('lenis-stopped');
      if (lenis) {
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, [scheduleRefresh]);

  // Single scroll lock source of truth — inner drawers use data-lenis-prevent so they still scroll smoothly
  useEffect(() => {
    const locked = navOpen || partDrawerOpen;
    if (locked) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
      document.documentElement.classList.remove('lenis-stopped');
      document.body.style.overflow = '';
    }
  }, [navOpen, partDrawerOpen]);

  useEffect(() => {
    if (!navOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navOpen]);

  const scrollToTarget = useCallback((top) => {
    setNavOpen(false);
    setPartDrawerOpen(false);
    requestAnimationFrame(() => {
      if (lenisRef.current) {
        lenisRef.current.start();
        lenisRef.current.scrollTo(top);
      } else {
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  }, []);

  const scrollTo = useCallback(
    (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
      scrollToTarget(top);
    },
    [scrollToTarget]
  );

  const openDriverArchive = useCallback(
    (driverId) => {
      setArchiveDriver(driverId);
      scrollTo('legends-archive');
    },
    [scrollTo]
  );

  const jumpToLegend = useCallback(
    (idx) => {
      const el = document.getElementById(`legend-item-${idx}`);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const offset = Math.max(0, (window.innerHeight - rect.height) / 2);
      const targetY = Math.max(0, rect.top + window.scrollY - offset);
      scrollToTarget(targetY);
    },
    [scrollToTarget]
  );

  const drawerTabIndex = navOpen ? 0 : -1;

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
            scrollToTarget(0);
          }}
        >
          <FlipText>F1 Atelier</FlipText>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <button type="button" className="nav-link flip-trigger" onClick={() => scrollTo('legends-stage')}>
            <FlipText>Legends</FlipText>
          </button>
          <button type="button" className="nav-link flip-trigger" onClick={() => scrollTo('wind-tunnel')}>
            <FlipText>Wind Tunnel</FlipText>
          </button>
          <button type="button" className="nav-link flip-trigger" onClick={() => scrollTo('reaction-test')}>
            <FlipText>Reaction</FlipText>
          </button>
          <button type="button" className="nav-link flip-trigger" onClick={() => scrollTo('systems')}>
            <FlipText>Parts</FlipText>
          </button>
          <button type="button" className="nav-link flip-trigger" onClick={() => scrollTo('pit-wall')}>
            <FlipText>Pit Wall</FlipText>
          </button>
          <button type="button" className="nav-link flip-trigger" onClick={() => scrollTo('eras')}>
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
        aria-hidden={!navOpen}
        onClick={() => setNavOpen(false)}
      >
        <aside
          className="nav-drawer"
          data-lenis-prevent
          onClick={(e) => e.stopPropagation()}
          aria-label="Full navigation"
        >
          <div className="drawer-group">
            <p className="drawer-heading">Explore</p>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollToTarget(0)}>
              <FlipText>Opening stage</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('legends-stage')}>
              <FlipText>Legends showcase</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('wind-tunnel')}>
              <FlipText>Wind tunnel lab</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('reaction-test')}>
              <FlipText>Reaction timer</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('systems')}>
              <FlipText>Car parts</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('pit-wall')}>
              <FlipText>Pit wall race</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('eras')}>
              <FlipText>Eras and blueprint</FlipText>
            </button>
            <button type="button" tabIndex={drawerTabIndex} className="drawer-link flip-trigger" onClick={() => scrollTo('hotlap')}>
              <FlipText>Hotlap time trial</FlipText>
            </button>
          </div>

          <div className="drawer-group drawer-group-sep">
            <p className="drawer-heading">Driver archives</p>
            {LEGEND_RECORDS.map((d) => (
              <button
                key={`drw-${d.id}`}
                type="button"
                tabIndex={drawerTabIndex}
                className="drawer-link flip-trigger"
                onClick={() => openDriverArchive(d.id)}
              >
                <FlipText>{d.name}</FlipText>
              </button>
            ))}
          </div>
        </aside>
      </div>

      <main>
        <section id="hero" className="hero-shell">
          <div className="hero-portal-frame">
            <div className="hero-media">
              <img
                src={`${BASE}AS.jpg`}
                alt="Ayrton Senna in McLaren race suit"
                className="hero-bg-img"
                onLoad={scheduleRefresh}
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

              <div className="hero-footer">
                <p className="hero-copy">
                  An interactive guide to Formula 1 aerodynamics, strategy, and six champions who pushed the limits.
                </p>
                <button type="button" className="btn-glow btn-light" onClick={() => scrollTo('legends-stage')}>
                  <span className="btn-face-clip">
                    <FlipText>Explore legends</FlipText>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="hero-loader-track" aria-hidden="true">
            <div className="hero-loader-fill" />
          </div>
        </section>

        <div className="marquee-strip" aria-label="Iconic constructors">
          <div className="marquee-track">
            {[...TEAMS, ...TEAMS, ...TEAMS, ...TEAMS].map((team, idx) => (
              <span key={`${team}-${idx}`} className="marquee-item">
                {team}
              </span>
            ))}
          </div>
        </div>

        <section id="legends-stage" ref={legendZoneRef} className="legends-water">
          <div className="legends-backdrop-track" aria-hidden="true">
            <div className="legends-backdrop-sticky">
              {LEGEND_RECORDS.map((item, idx) => (
                <img
                  key={`bg-${item.id}`}
                  src={item.image}
                  alt=""
                  style={{ objectPosition: item.pos }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className={`legends-bg legends-bg-${idx}`}
                />
              ))}
              <div className="legends-scrim" />
            </div>
          </div>

          <div className="legends-ui-track">
            <div className="legends-ui-sticky">
              <div className="legend-controls">
                <div className="legend-jump-row">
                  {LEGEND_RECORDS.map((item, idx) => (
                    <button
                      type="button"
                      key={`jump-${item.id}`}
                      onClick={() => jumpToLegend(idx)}
                      className={`legend-jump-btn flip-trigger tabular${idx === activeLegend ? ' is-active' : ''}`}
                    >
                      <FlipText>{`0${idx + 1}`}</FlipText>
                    </button>
                  ))}
                </div>
                <div className="legend-progress">
                  <div ref={progressBarRef} className="legend-progress-fill" />
                </div>
              </div>
            </div>
          </div>

          <div className="legends-water-grid">
            <div className="legends-media-col">
              <div className="legends-media-sticky">
                <div className="legend-frame">
                  {LEGEND_RECORDS.map((item, idx) => (
                    <div
                      key={`fg-${item.id}`}
                      style={{ zIndex: idx + 1 }}
                      className={`legend-layer legend-layer-${idx}`}
                    >
                      <div className="legend-media-inner">
                        <DriverPortrait
                          driver={item}
                          className="legend-img"
                          onLoad={scheduleRefresh}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="legends-copy-flow">
              {LEGEND_RECORDS.map((item, idx) => (
                <article
                  key={`flow-${item.id}`}
                  id={`legend-item-${idx}`}
                  className={`legend-flow-item legend-flow-${idx}`}
                >
                  <div className="legend-mobile-portrait">
                    <DriverPortrait driver={item} className="legend-img" />
                  </div>
                  <p className="legend-counter tabular">
                    0{idx + 1} / 0{COUNT_TOTAL}
                  </p>
                  <h2 className="legend-name">{item.name}</h2>
                  <p className="legend-meta">
                    {item.car}, {item.titles}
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
                </article>
              ))}
            </div>
          </div>
        </section>

        <LegendsArchive
          activeId={archiveDriver}
          onSelect={setArchiveDriver}
          onBlindSolved={handleBlindSolved}
        />

        <div className="tunnel-band">
          <WindTunnel
            setup={setup}
            onChangeSetup={updateSetup}
            onChallengeSolved={markSolved}
          />
        </div>

        <ReactionTimerSection />

        <PartsSection
          setup={setup}
          onChangeSetup={updateSetup}
          onDrawerChange={handleDrawerToggle}
        />

        <PitWallSim
          setup={setup}
          onChangeCompound={handleCompoundChange}
          onWin={handlePitWallWin}
        />

        <div id="eras">
          <TimelineSection />
        </div>

        <HotlapGame setup={setup} />

        <section id="closing" className="closing-section">
          <img
            src={`${BASE}MS.jpg`}
            alt="Michael Schumacher celebrating"
            className="closing-bg"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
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
              onClick={() => scrollToTarget(0)}
            >
              <span className="btn-face-clip">
                <FlipText>Back to top</FlipText>
              </span>
            </button>
          </div>
        </section>
      </main>

      {scrolled && showDock && (
        <aside className="setup-dock tabular" aria-label="Active car setup">
          <span>Wing {setup.wingAngle}%</span>
          <span>Tyre {setup.compound}</span>
          <button type="button" className="setup-dock-link" onClick={() => scrollTo('hotlap')}>
            Drive
          </button>
          <button
            type="button"
            className="setup-dock-hide"
            onClick={() => setShowDock(false)}
            aria-label="Hide setup bar"
          >
            Hide
          </button>
        </aside>
      )}
    </div>
  );
}