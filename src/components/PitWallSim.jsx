import React, { useEffect, useMemo, useRef, useState } from 'react';
import FlipText from './FlipText.jsx';

const TYRES = {
  soft: { label: 'Soft', tagline: 'Fast, wears quick', base: 89.6, deg: 0.17, cliff: 7, cliffPen: 0.85, warm: 0.0, color: 'var(--accent)' },
  medium: { label: 'Medium', tagline: 'Balanced pace', base: 90.5, deg: 0.09, cliff: 13, cliffPen: 0.55, warm: 0.2, color: 'var(--accent-amber)' },
  hard: { label: 'Hard', tagline: 'Slow, lasts long', base: 91.4, deg: 0.04, cliff: 20, cliffPen: 0.25, warm: 0.4, color: 'var(--text-primary)' },
};

const TOTAL_LAPS = 20;
const PIT_TIME_SEC = 15.0;

function simulateOneStop(startComp, pitLap, nextComp) {
  let total = 0;
  let age = 0;
  let curr = startComp;
  const laps = [];

  for (let lap = 1; lap <= TOTAL_LAPS; lap += 1) {
    const pitted = lap === pitLap;
    if (pitted) {
      curr = nextComp;
      age = 0;
      total += PIT_TIME_SEC;
    }
    const c = TYRES[curr];
    age += 1;
    const warm = age === 1 ? c.warm : 0;
    const wear = (age - 1) * c.deg;
    const cliffLaps = Math.max(0, age - c.cliff);
    const cliff = cliffLaps ** 1.35 * c.cliffPen;
    total += c.base + warm + wear + cliff;
    laps.push({
      lap,
      total,
      tyre: curr,
      pitted,
      worn: age > c.cliff,
    });
  }
  return laps;
}

export default function PitWallSim({ setup, onChangeCompound, onWin }) {
  const [pitLap, setPitLap] = useState(8);
  const [nextTyre, setNextTyre] = useState('medium');
  const [currentLap, setCurrentLap] = useState(TOTAL_LAPS);
  const [racing, setRacing] = useState(false);
  const timerRef = useRef(null);

  const sameTyre = setup.compound === nextTyre;

  const playerLaps = useMemo(
    () => simulateOneStop(setup.compound, pitLap, nextTyre),
    [setup.compound, pitLap, nextTyre]
  );

  // Rival always starts on Soft and pits on Lap 11 for Medium
  const rivalLaps = useMemo(() => simulateOneStop('soft', 11, 'medium'), []);

  const playerNow = playerLaps[currentLap - 1];
  const rivalNow = rivalLaps[currentLap - 1];
  const gapSec = rivalNow.total - playerNow.total; // positive = player ahead
  const finalGap = rivalLaps[TOTAL_LAPS - 1].total - playerLaps[TOTAL_LAPS - 1].total;
  const playerWon = !sameTyre && finalGap > 0;

  // Map finish progress relative to rival across the horizontal track
  const refTime = rivalNow.total;
  const playerPct = Math.max(4, Math.min(98, (currentLap / TOTAL_LAPS) * 92 + Math.max(-8, Math.min(6, (refTime - playerNow.total) * 0.45))));
  const rivalPct = Math.max(4, Math.min(98, (currentLap / TOTAL_LAPS) * 92));

  useEffect(() => {
    if (currentLap === TOTAL_LAPS && playerWon && onWin) onWin();
  }, [currentLap, playerWon, onWin]);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const startRace = () => {
    clearInterval(timerRef.current);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCurrentLap(TOTAL_LAPS);
      setRacing(false);
      return;
    }
    setCurrentLap(1);
    setRacing(true);
    let lap = 1;
    timerRef.current = setInterval(() => {
      lap += 1;
      setCurrentLap(lap);
      if (lap >= TOTAL_LAPS) {
        clearInterval(timerRef.current);
        setRacing(false);
      }
    }, 180);
  };

  return (
    <section id="pit-wall" className="pitwall-band">
      <div className="section-wrap">
        <h2 className="section-title">Pit wall race</h2>
        <p className="section-sub">
          Pick your tyres and pit stop lap to beat the rival over 20 laps. Every pit stop costs 15 seconds.
        </p>

        <div className="pit-simple-grid">
          <div className="pitwall-controls">
            <div className="pitwall-row">
              <span className="pitwall-label">Start tyre</span>
              <div className="tyre-card-row">
                {['soft', 'medium', 'hard'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChangeCompound(c)}
                    className={`tyre-pick${setup.compound === c ? ' is-active' : ''}`}
                  >
                    <span className="tyre-dot" style={{ backgroundColor: TYRES[c].color }} />
                    <span className="tyre-name">{TYRES[c].label}</span>
                    <span className="tyre-tag">{TYRES[c].tagline}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pitwall-row">
              <div className="control-row">
                <span>Pit on lap</span>
                <span className="tabular is-red">Lap {pitLap} of {TOTAL_LAPS}</span>
              </div>
              <input
                type="range"
                min="4"
                max="17"
                value={pitLap}
                onChange={(e) => setPitLap(Number(e.target.value))}
                className="atelier-slider"
              />
            </div>

            <div className="pitwall-row">
              <span className="pitwall-label">Switch to tyre</span>
              <div className="seg-group">
                {['soft', 'medium', 'hard'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNextTyre(c)}
                    className={`seg-btn${nextTyre === c ? ' is-active' : ''}`}
                  >
                    {TYRES[c].label}
                  </button>
                ))}
              </div>
              {sameTyre && (
                <p className="pit-rule-warn">Pick two different tyres — dry F1 rules require switching.</p>
              )}
            </div>

            <button
              type="button"
              onClick={startRace}
              disabled={sameTyre}
              className="btn-glow btn-atelier pitwall-run-btn"
            >
              <span className="btn-face-clip">
                <FlipText>{racing ? `Racing lap ${currentLap}` : 'Start 20-lap race'}</FlipText>
              </span>
            </button>
          </div>

          <div className="pit-track-board">
            <div className="pit-board-head">
              <span className="telemetry-label">Lap {currentLap} / {TOTAL_LAPS}</span>
              <span className={`pitwall-gap tabular${gapSec >= 0 ? ' is-green' : ' is-red'}`}>
                {sameTyre
                  ? 'Choose different tyres'
                  : gapSec >= 0
                    ? `Ahead by ${gapSec.toFixed(1)} s`
                    : `Behind by ${Math.abs(gapSec).toFixed(1)} s`}
              </span>
            </div>

            <div className="race-lane">
              <div className="race-lane-label">
                <span>You</span>
                <span className="race-lane-status">
                  {playerNow.pitted
                    ? 'In pit stop!'
                    : playerNow.worn
                      ? 'Tyres worn out'
                      : TYRES[playerNow.tyre].label}
                </span>
              </div>
              <div className="race-lane-bar">
                <div
                  className="race-pit-flag"
                  style={{ left: `${(pitLap / TOTAL_LAPS) * 92}%` }}
                  title={`Your pit stop: Lap ${pitLap}`}
                />
                <div
                  className="race-car-dot is-you"
                  style={{
                    left: `${playerPct}%`,
                    backgroundColor: TYRES[playerNow.tyre].color,
                  }}
                />
              </div>
            </div>

            <div className="race-lane">
              <div className="race-lane-label">
                <span>Rival (Soft then Medium)</span>
                <span className="race-lane-status">
                  {rivalNow.pitted ? 'In pit stop!' : TYRES[rivalNow.tyre].label}
                </span>
              </div>
              <div className="race-lane-bar">
                <div
                  className="race-pit-flag"
                  style={{ left: `${(11 / TOTAL_LAPS) * 92}%` }}
                  title="Rival pits Lap 11"
                />
                <div
                  className="race-car-dot is-rival"
                  style={{
                    left: `${rivalPct}%`,
                    backgroundColor: TYRES[rivalNow.tyre].color,
                  }}
                />
              </div>
            </div>

            <div className="pit-verdict">
              {sameTyre
                ? 'Choose a different second tyre to run a legal dry race.'
                : playerWon
                  ? `You win by ${finalGap.toFixed(1)} s. Good pit timing beat the rival's tyre wear.`
                  : `Rival wins by ${Math.abs(finalGap).toFixed(1)} s. Try pitting earlier on Softs (around Lap 8) or saving fresh Softs for the end.`}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}