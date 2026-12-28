import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TelemetryCompare from './TelemetryCompare.jsx';
import { useSmartCutout } from '../utils/cutout.js';
import { LEGEND_RECORDS } from '../data/legends.js';
import './LegendsArchive.css';

gsap.registerPlugin(ScrollTrigger);

export { LEGEND_RECORDS };

const AUTO_CYCLE_MS = 3500;

const VIEW_MODES = [
  { code: '01', label: 'Cutout' },
  { code: '02', label: 'Poster' },
  { code: '03', label: 'WDC' },
];

function BentoHeroVisual({ driver, viewMode }) {
  const cutoutSrc = useSmartCutout(
    [driver.cutoutPng, driver.cutoutJpg, driver.image],
    { crop: false, rotateHorizontal: false, maxDim: 820 }
  );

  if (viewMode === 1) {
    return (
      <img
        key={`${driver.id}-car`}
        src={driver.bgImage}
        alt={`${driver.name} ${driver.car}`}
        className="lb-hero-main-img"
        style={{ objectPosition: '50% 50%' }}
        onError={(e) => { e.currentTarget.src = driver.image; }}
      />
    );
  }

  if (viewMode === 2) {
    return (
      <img
        key={`${driver.id}-wdc`}
        src={driver.wdcImage}
        alt={`${driver.name} ${driver.wdcClinch} celebration`}
        className="lb-hero-main-img"
        style={{ objectPosition: '50% 24%' }}
        onError={(e) => { e.currentTarget.src = driver.image; }}
      />
    );
  }

  return (
    <>
      <img
        src={driver.bgImage}
        alt=""
        aria-hidden="true"
        className="lb-hero-bg-photo"
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
      <div key={`${driver.id}-cut`} className="lb-hero-cutout-wrap">
        <img
          src={cutoutSrc || driver.image}
          alt={driver.name}
          className="lb-hero-cutout-img"
          draggable="false"
        />
      </div>
    </>
  );
}

export default function LegendsArchive({ activeId, onSelect, onBlindSolved }) {
  const sectionRef = useRef(null);
  const milestonesRef = useRef(null);
  const [viewMode, setViewMode] = useState(0);
  const [carouselStart, setCarouselStart] = useState(0);
  const [showMore, setShowMore] = useState(false);

  const [inView, setInView] = useState(false);

  const activeIdx = Math.max(0, LEGEND_RECORDS.findIndex((d) => d.id === activeId));
  const driver = LEGEND_RECORDS[activeIdx] || LEGEND_RECORDS[0];

  useEffect(() => {
    setViewMode(0);
    setShowMore(false);
    setCarouselStart((prev) => {
      const inWindow = [0, 1, 2, 3].some(
        (offset) => (prev + offset) % LEGEND_RECORDS.length === activeIdx
      );
      return inWindow ? prev : activeIdx;
    });
  }, [activeIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [showMore]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
  if (!inView || showMore) return undefined;

  const timer = window.setTimeout(() => {
    if (viewMode < VIEW_MODES.length - 1) {
      setViewMode((m) => m + 1);
    } else {
      setViewMode(0);
      const nextIdx = (activeIdx + 1) % LEGEND_RECORDS.length;
      onSelect(LEGEND_RECORDS[nextIdx].id);
    }
  }, AUTO_CYCLE_MS);

  return () => window.clearTimeout(timer);
}, [inView, showMore, viewMode, activeIdx, onSelect]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !sectionRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.lb-ambient-layer',
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const visibleDrivers = [0, 1, 2, 3].map(
    (offset) => LEGEND_RECORDS[(carouselStart + offset) % LEGEND_RECORDS.length]
  );

  const stepDriver = (dir) => {
    setViewMode(0);
    const nextIdx = (activeIdx + dir + LEGEND_RECORDS.length) % LEGEND_RECORDS.length;
    onSelect(LEGEND_RECORDS[nextIdx].id);
  };

  const handleViewMore = () => {
    
    setShowMore((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          milestonesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      return next;
    });
  };

  return (
    <section
      id="legends-archive"
      ref={sectionRef}
      className={`lb-section is-driver-${driver.id}`}
    >
      <div className="lb-ambient-layer" aria-hidden="true">
        {LEGEND_RECORDS.map((d) => (
          <img
            key={`lb-amb-${d.id}`}
            src={d.bgImage}
            alt=""
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
            className={`lb-ambient-img${d.id === driver.id ? ' is-active' : ''}`}
          />
        ))}
      </div>
      <div className="lb-ambient-scrim" aria-hidden="true" />

      <div className="lb-wrap">
        <div className="lb-header">
          <h2 className="lb-section-title">Driver history</h2>
          <p className="lb-section-sub">Career totals and WDC records (updated December 2026).</p>
        </div>

        <div className="lb-bento">
          <div className="lb-carousel-dock" role="tablist" aria-label="Choose driver">
            <button
              type="button"
              className="lb-arrow-btn is-prev"
              onClick={() => stepDriver(-1)}
              aria-label="Previous driver"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="lb-dock-track">
              {visibleDrivers.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={d.id === driver.id}
                  onClick={() => {
                    setViewMode(0);
                    onSelect(d.id);
                  }}
                  className={`lb-thumb-card${d.id === driver.id ? ' is-active' : ''}`}
                >
                  <img
                    src={d.image}
                    alt={d.name}
                    style={{ objectPosition: d.pos }}
                    className="lb-thumb-img"
                    loading="lazy"
                  />
                  <span className="lb-thumb-scrim" aria-hidden="true" />
                  <span className="lb-thumb-pill">{d.short}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="lb-arrow-btn is-next"
              onClick={() => stepDriver(1)}
              aria-label="Next driver"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="lb-left">
            <div key={`${driver.id}-${viewMode}`} className="lb-left-swap">
              <p className="lb-team-label">{driver.team}</p>
              <h3 className="lb-driver-title">{driver.name}</h3>
              <p className="lb-driver-sub">{driver.titles}, {driver.car}</p>

              {viewMode === 0 && <p className="lb-body-copy">{driver.desc}</p>}
              {viewMode === 1 && (
                <>
                  <blockquote className="lb-inline-quote">“{driver.quote}”</blockquote>
                  <p className="lb-body-copy">{driver.styleNote}</p>
                </>
              )}
              {viewMode === 2 && (
                <ul className="lb-mini-milestones">
                  {driver.milestones.slice(0, 3).map((m) => (
                    <li key={m.period}>
                      <span className="lb-mm-year">{m.period}</span>
                      <span className="lb-mm-text">{m.heading}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="lb-pill-row">
                {driver.stats.slice(0, 5).map((s) => (
                  <span key={s.label} className="lb-stat-pill">{`${s.value} ${s.label}`}</span>
                ))}
                <button
                  type="button"
                  className="lb-more-pill"
                  aria-expanded={showMore}
                  onClick={handleViewMore}
                >
                  {showMore ? 'Back to card' : 'View more'}
                </button>
              </div>
            </div>
          </div>

        <div className="lb-right">
            <div className="lb-dock-notch" aria-hidden="true" />
            <div className="lb-hero-layer">
              <BentoHeroVisual driver={driver} viewMode={viewMode} />
            </div>
            <div className="lb-hero-scrim" aria-hidden="true" />

            <div className="lb-view-rail" role="tablist" aria-label="Driver view mode">
              {VIEW_MODES.map((m, idx) => (
                <button
                  key={m.code}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === idx}
                  aria-label={m.label}
                  onClick={() => {
                    setViewMode(idx);
                  }}
                  className={`lb-rail-btn${viewMode === idx ? ' is-active' : ''}`}
                >
                  {m.code}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="lb-callout-pill is-top"
              onClick={() => {
                setViewMode(1);
              }}
            >
              <span className="lb-callout-dot" aria-hidden="true" />
              <span>{driver.trait}</span>
            </button>

            <button
              type="button"
              className="lb-callout-pill is-bottom"
              onClick={() => {
                setViewMode(2);
              }}
            >
              <span className="lb-callout-dot" aria-hidden="true" />
              <span>{driver.wdcClinch}</span>
            </button>
          </div>
        </div>

        {showMore && (
          <div ref={milestonesRef} className="lb-milestones">
            {driver.milestones.map((m, idx) => (
              <article key={m.period} className="lb-milestone-card" style={{ '--m-delay': `${idx * 45}ms` }}>
                <p className="lb-milestone-period">{m.period}</p>
                <h4 className="lb-milestone-title">{m.heading}</h4>
                <p className="lb-milestone-desc">{m.detail}</p>
              </article>
            ))}
          </div>
        )}

        <TelemetryCompare onBlindSolved={onBlindSolved} />
      </div>
    </section>
  );
}