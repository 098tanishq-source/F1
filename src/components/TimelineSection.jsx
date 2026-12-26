import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RegCompare from './RegCompare.jsx';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const ERAS = [
  {
    num: '01 / 05',
    year: '1950s',
    title: 'Front-engine cigars',
    hp: '250 to 300 HP',
    weight: 'Around 700 kg',
    note: 'Minimal bodywork, narrow treaded tyres, and raw mechanical grip on open circuits.',
    image: `${BASE}AS.jpg`,
    pos: '50% 22%',
  },
  {
    num: '02 / 05',
    year: '1970s',
    title: 'Wings and ground effect',
    hp: 'Around 500 HP',
    weight: 'Around 585 kg',
    note: 'Inverted wings and sliding underfloor skirts pulled cars onto the tarmac through fast corners.',
    image: `${BASE}MS.jpg`,
    pos: '50% 45%',
  },
  {
    num: '03 / 05',
    year: '1988 to 1994',
    title: 'Turbo and active tech',
    hp: '650 to 1,000+ HP',
    weight: 'Around 505 kg',
    note: 'High-boost qualifying engines, early semi-auto shifts, and active suspension systems.',
    image: `${BASE}AS.jpg`,
    pos: '50% 18%',
  },
  {
    num: '04 / 05',
    year: '2004',
    title: 'High-revving V10 era',
    hp: '900+ HP',
    weight: 'Around 605 kg',
    note: 'Screaming V10 power units like the Ferrari F2004 set benchmark lap times for over a decade.',
    image: `${BASE}MS.jpg`,
    pos: '50% 52%',
  },
  {
    num: '05 / 05',
    year: '2014 to 2026',
    title: 'Hybrid and active aero',
    hp: 'Around 1,000 HP',
    weight: '768 to 798 kg',
    note: 'Turbo-hybrid efficiency, titanium Halo protection, energy recovery, and modern active aero.',
    image: `${BASE}HL.jpg`,
    pos: '50% 76%',
  },
];

export default function TimelineSection() {
  const zoneRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);
  const activeRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 901px)', () => {
      const zone = zoneRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!zone || !viewport || !track) return;

      const getTravel = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      gsap.fromTo(
        track,
        { x: 0 },
        {
          x: () => -getTravel(),
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: zone,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress)})`;
              }
              const next = Math.min(ERAS.length - 1, Math.floor(self.progress * ERAS.length));
              if (next !== activeRef.current) {
                activeRef.current = next;
                setActiveIdx(next);
              }
            },
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <>
      <section ref={zoneRef} className="eras-scroll-zone">
        <div className="eras-sticky">
          <div className="eras-head">
            <h2 className="section-title">How the machines evolved</h2>
            <p className="eras-counter tabular">{ERAS[activeIdx].num}</p>
          </div>

          <div ref={viewportRef} className="eras-viewport">
            <div ref={trackRef} className="eras-track">
              {ERAS.map((era, i) => (
                <article
                  key={era.year}
                  className={`era-card${i === activeIdx ? ' is-active' : ''}`}
                  onClick={() => setActiveIdx(i)}
                >
                  <div className="era-card-media">
                    <img
                      src={era.image}
                      alt={era.title}
                      style={{ objectPosition: era.pos }}
                      className="era-card-img"
                    />
                    <div className="era-card-scrim" />
                    <span className="era-card-num tabular">{era.num}</span>
                  </div>

                  <div className="era-card-body">
                    <p className="eras-year tabular">{era.year}</p>
                    <h3 className="eras-title">{era.title}</h3>
                    <p className="eras-note">{era.note}</p>

                    <div className="era-card-stats">
                      <div>
                        <span className="eras-stat-label">Power</span>
                        <span className="eras-stat-val tabular">{era.hp}</span>
                      </div>
                      <div>
                        <span className="eras-stat-label">Min weight</span>
                        <span className="eras-stat-val tabular">{era.weight}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="eras-progress-wrap">
            <div className="eras-progress">
              <div ref={progressRef} className="eras-progress-fill" />
            </div>
          </div>
        </div>
      </section>

      <RegCompare />
    </>
  );
}