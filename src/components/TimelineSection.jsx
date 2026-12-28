import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './TimelineSection.css';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;

const ERAS = [
  {
    num: '01 / 05',
    years: '1950 to 1959',
    title: 'Front-engine era',
    desc: 'Skinny tyres, drum brakes, and open cockpits. Almost zero grip, all driver nerve.',
    power: '250 to 420 HP',
    weight: 'Around 500 kg',
    image: `${BASE}machines/Front-engine.jpg`,
  },
  {
    num: '02 / 05',
    years: '1970 to 1982',
    title: 'Wings and ground effect',
    desc: 'Upside-down wings and sliding floor skirts sucked cars straight into fast corners.',
    power: '450 to 600+ HP',
    weight: 'Around 585 kg',
    image: `${BASE}machines/${encodeURIComponent('wings and ground.jpg')}`,
  },
  {
    num: '03 / 05',
    years: '1988 to 1994',
    title: 'Turbo and active tech',
    desc: 'Wild qualifying boost, early paddle shifts, and computers adjusting ride height on the fly.',
    power: '650 to 1,000+ HP',
    weight: 'Around 505 kg',
    image: `${BASE}machines/${encodeURIComponent('Turbo and active tech.png')}`,
  },
  {
    num: '04 / 05',
    years: '2004',
    title: 'High-revving V10 era',
    desc: 'Light, loud V10 cars like the F2004. Those lap records stood for over ten years.',
    power: '900+ HP',
    weight: 'Around 605 kg',
    image: `${BASE}machines/v10-era.png`,
  },
  {
    num: '05 / 05',
    years: '2014 to 2026',
    title: 'Hybrid and active aero',
    desc: 'V6 turbo-hybrids with big battery packs, the Halo, and wings that open on straights.',
    power: 'Around 1,000 HP',
    weight: '768 to 798 kg',
    image: `${BASE}machines/${encodeURIComponent('active aero.jpg')}`,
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

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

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
            if (bar) bar.style.transform = `scaleX(${Math.max(0.2, p)})`;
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
    <section id="timeline" ref={sectionRef} className="section-wrap tl-section">
      <div className="tl-header">
        <h2 className="section-title tl-title">How the machines evolved</h2>
        <span className="tabular tl-counter">{`0${activeIdx + 1} / 0${ERAS.length}`}</span>
      </div>

      <div ref={viewportRef} className="tl-viewport">
        <div ref={trackRef} className="tl-track">
          {ERAS.map((era, idx) => (
            <article
              key={era.num}
              onClick={() => setActiveIdx(idx)}
              className={`tl-card${idx === activeIdx ? ' is-active' : ''}`}
            >
              <div className="tl-media">
                <img src={era.image} alt={era.title} loading="lazy" className="tl-img" />
                <div aria-hidden="true" className="tl-media-scrim" />
                <span className="tabular tl-num">{era.num}</span>
              </div>

              <div className="tl-body">
                <span className="tabular tl-years">{era.years}</span>
                <h3 className="tl-card-title">{era.title}</h3>
                <p className="tl-desc">{era.desc}</p>

                <div className="tl-specs">
                  <div>
                    <div className="tl-spec-label">Power</div>
                    <div className="tabular tl-spec-value">{era.power}</div>
                  </div>
                  <div>
                    <div className="tl-spec-label">Min weight</div>
                    <div className="tabular tl-spec-value">{era.weight}</div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="tl-progress-track">
        <div ref={progressBarRef} className="tl-progress-bar" />
      </div>
    </section>
  );
}