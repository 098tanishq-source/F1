import React from 'react';
import FlipText from './FlipText.jsx';
import { LIVERIES } from './LiverySwitcher.jsx';
import './HeroSection.css';

const BASE = import.meta.env.BASE_URL;

const HERO_SPECS = [
  { value: '3,400 mm', label: 'Wheelbase' },
  { value: '1,900 mm', label: 'Width' },
  { value: '768 kg', label: 'Min weight' },
  { value: '350 kW', label: 'MGU-K' },
];

export default function HeroSection({ liveryId = 'ferrari', onExplore, onOpenHotlap, onImageLoad }) {
  const team = LIVERIES.find((t) => t.id === liveryId) || LIVERIES[0];

  return (
    <section id="hero" className="hp-section">
      <div className={`hp-poster is-${team.id}`}>
        <div className="hp-slash" aria-hidden="true">
          <div className="hp-slash-edge" />
        </div>

        <div className="hp-ghost-num" aria-hidden="true">{team.shortCode}</div>
        <div className="hp-wordmark" aria-hidden="true">{team.wordmark}</div>

        <svg
          viewBox="0 0 600 320"
          fill="none"
          className="hp-circuit-svg"
          aria-hidden="true"
        >
          <path
            d="M52 246 C88 242, 118 228, 134 196 L158 142 C172 110, 212 96, 250 112 L292 130 C324 144, 344 128, 366 96 L402 52 C432 22, 488 26, 514 66 L546 118 C566 150, 548 192, 508 202 L428 220 C392 228, 362 252, 336 274 C308 298, 256 300, 216 286 L92 262 C64 258, 44 248, 52 246 Z"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="hp-repeat-mark" aria-hidden="true">
          {team.chassis}<br />
          {team.chassis}<br />
          {team.chassis}
        </div>

        <header className="hp-topbar">
          <div className="hp-top-left">
            <span>F1 Atelier</span>
            <span className="hp-top-divider" aria-hidden="true" />
            <span>{team.fullName}</span>
          </div>
          <div className="hp-top-right">
            <span>2026 Season</span>
            <span className="hp-top-year">{team.chassis}</span>
          </div>
        </header>

        <div className="hp-stage">
          <div className="hp-visual-left" aria-hidden="true">
            <img
              key={`${team.id}-front`}
              src={`${BASE}${team.frontImg}`}
              alt=""
              className="hp-main-car"
              draggable="false"
              onLoad={onImageLoad}
            />
          </div>

          <div className="hp-info-right">
            <p className="hp-team-line">{team.fullName}</p>
            <h1 className="hp-chassis-title">{team.chassis}</h1>
            <p className="hp-tagline">{team.tagline}</p>
            <div className="hp-actions">
              <button
                type="button"
                className="hp-btn-primary flip-trigger"
                onClick={onExplore}
              >
                <FlipText>Explore legends</FlipText>
              </button>
              <button
                type="button"
                className="hp-btn-secondary flip-trigger"
                onClick={onOpenHotlap}
              >
                <FlipText>Hotlap trial</FlipText>
              </button>
            </div>
          </div>
        </div>

        <div className="hp-side-car-wrap" aria-hidden="true">
          <img
            key={`${team.id}-side`}
            src={`${BASE}${team.sideImg}`}
            alt=""
            className="hp-side-car"
            draggable="false"
            onLoad={onImageLoad}
          />
        </div>

        <div className="hp-spec-strip" aria-label="2026 Formula 1 specs">
          {HERO_SPECS.map((item) => (
            <div key={item.label} className="hp-spec-cell">
              <span className="hp-spec-val">{item.value}</span>
              <span className="hp-spec-label">{item.label}</span>
            </div>
          ))}
          <div className="hp-spec-badge">{team.label}</div>
        </div>
      </div>
    </section>
  );
}