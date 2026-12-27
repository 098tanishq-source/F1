import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;
 
const ERAS = [
  {
    num: '01 / 05',
    years: '1950 to 1959',
    title: 'Front-engine era',
    desc: 'Narrow tyres, drum brakes, and exposed cockpits demanded smooth steering and courage over every crest.',
    power: '250 to 420 HP',
    weight: 'Around 500 kg',
    image: `${BASE}machines/Front-engine.jpg`,
    fallback: `${BASE}AS.jpg`,
  },
  {
    num: '02 / 05',
    years: '1970 to 1982',
    title: 'Wings and ground effect',
    desc: 'Inverted wings and sliding underfloor skirts pulled cars onto the tarmac through fast corners.',
    power: '450 to 600+ HP',
    weight: 'Around 585 kg',
    image: `${BASE}machines/${encodeURIComponent('wings and ground.jpg')}`,
    fallback: `${BASE}MS.jpg`,
  },
  {
    num: '03 / 05',
    years: '1988 to 1994',
    title: 'Turbo and active tech',
    desc: 'High-boost qualifying engines, early semi-auto shifts, and active suspension systems.',
    power: '650 to 1,000+ HP',
    weight: 'Around 505 kg',
    image: `${BASE}machines/${encodeURIComponent('Turbo and active tech.png')}`,
    fallback: `${BASE}AS.jpg`,
  },
  {
    num: '04 / 05',
    years: '2004',
    title: 'High-revving V10 era',
    desc: 'Screaming V10 power units like the Ferrari F2004 set benchmark lap times for over a decade.',
    power: '900+ HP',
    weight: 'Around 605 kg',
    image: `${BASE}machines/v10-era.png`,
    fallback: `${BASE}MS.jpg`,
  },
  {
    num: '05 / 05',
    years: '2014 to 2026',
    title: 'Hybrid and active aero',
    desc: 'Turbo-hybrid efficiency, titanium Halo protection, energy recovery, and modern active aero.',
    power: 'Around 1,000 HP',
    weight: '768 to 798 kg',
    image: `${BASE}machines/${encodeURIComponent('active aero.jpg')}`,
    fallback: `${BASE}HL.jpg`,
  },
];

export default function TimelineSection() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const bar = progressBarRef.current;
    if (!section || !viewport || !track) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const getScrollDist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      gsap.to(track, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(420, getScrollDist() + 260)}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (bar) {
              bar.style.transform = `scaleX(${Math.max(0.2, p)})`;
            }
            const idx = Math.min(ERAS.length - 1, Math.round(p * (ERAS.length - 1)));
            setActiveIdx((prev) => (prev === idx ? prev : idx));
          },
        },
      });
    }, section);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="section-wrap"
      style={{
        overflowX: 'clip',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <h2
          className="section-title"
          style={{
            margin: 0,
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: 'clamp(2.1rem, 4vw, 3.2rem)',
            fontWeight: 500,
            letterSpacing: '-0.02em',
          }}
        >
          How the machines evolved
        </h2>
        <span
          className="tabular"
          style={{
            fontSize: '0.9rem',
            fontWeight: 600,
            color: '#e11d48',
            letterSpacing: '0.06em',
          }}
        >
          {`0${activeIdx + 1} / 0${ERAS.length}`}
        </span>
      </div>

      <div
        ref={viewportRef}
        style={{
          width: '100%',
          overflow: 'hidden',
          paddingBottom: '1.25rem',
        }}
      >
        <div
          ref={trackRef}
          style={{
            display: 'flex',
            gap: '1.25rem',
            width: 'max-content',
            willChange: 'transform',
          }}
        >
          {ERAS.map((era, idx) => {
            const isActive = idx === activeIdx;
            return (
              <article
                key={era.num}
                onClick={() => setActiveIdx(idx)}
                style={{
                  width: 'clamp(290px, 28vw, 355px)',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#111216',
                  border: `1px solid ${isActive ? 'rgba(225, 29, 72, 0.72)' : 'rgba(255, 255, 255, 0.1)'}`,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'border-color 220ms ease, transform 220ms ease',
                  transform: isActive ? 'translateY(-2px)' : 'none',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '205px',
                    background: '#090a0d',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={era.image}
                    alt={era.title}
                    loading="lazy"
                    onError={(e) => {
                      if (e.currentTarget.src !== era.fallback) {
                        e.currentTarget.src = era.fallback;
                      }
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'block',
                      objectFit: 'cover',
                      objectPosition: 'center center',
                      transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                      transform: isActive ? 'scale(1.04)' : 'scale(1)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to bottom, rgba(8,8,10,0.45) 0%, transparent 45%, rgba(17,18,22,0.92) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <span
                    className="tabular"
                    style={{
                      position: 'absolute',
                      top: '0.85rem',
                      left: '1rem',
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      color: '#f4f4f5',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {era.num}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    padding: '1.15rem 1.25rem 1.35rem',
                  }}
                >
                  <span
                    className="tabular"
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      color: '#e11d48',
                      marginBottom: '0.45rem',
                    }}
                  >
                    {era.years}
                  </span>
                  <h3
                    style={{
                      margin: '0 0 0.65rem',
                      fontFamily: "'Cormorant Garamond', Georgia, serif",
                      fontSize: '1.65rem',
                      fontWeight: 500,
                      lineHeight: 1.08,
                      color: '#f4f4f5',
                    }}
                  >
                    {era.title}
                  </h3>
                  <p
                    style={{
                      margin: '0 0 1.25rem',
                      fontSize: '0.86rem',
                      lineHeight: 1.5,
                      color: '#a1a1aa',
                      flex: 1,
                    }}
                  >
                    {era.desc}
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.75rem',
                      paddingTop: '0.9rem',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.76rem', color: '#a1a1aa', marginBottom: '0.2rem' }}>
                        Power
                      </div>
                      <div className="tabular" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f4f4f5' }}>
                        {era.power}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.76rem', color: '#a1a1aa', marginBottom: '0.2rem' }}>
                        Min weight
                      </div>
                      <div className="tabular" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f4f4f5' }}>
                        {era.weight}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div
        aria-hidden="true"
        style={{
          width: '100%',
          height: '2px',
          background: 'rgba(255, 255, 255, 0.14)',
          overflow: 'hidden',
        }}
      >
        <div
          ref={progressBarRef}
          style={{
            width: '100%',
            height: '100%',
            background: '#f4f4f5',
            transformOrigin: 'left center',
            transform: 'scaleX(0.2)',
          }}
        />
      </div>
    </section>
  );
}