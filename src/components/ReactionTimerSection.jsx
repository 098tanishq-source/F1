import React, { useCallback, useEffect, useRef, useState } from 'react';
import FlipText from './FlipText.jsx';

// Verified published F1 driver race-start reaction times ONLY
const DRIVER_BENCHMARKS = [
  {
    id: 'bottas',
    label: 'Valtteri Bottas',
    detail: '2017 Austrian GP (FIA timing data)',
    ms: 201,
  },
  {
    id: 'hamilton',
    label: 'Lewis Hamilton',
    detail: '2021 US GP start data (Drive.com.au)',
    ms: 300,
  },
  {
    id: 'verstappen',
    label: 'Max Verstappen',
    detail: '2021 US GP start data (Drive.com.au)',
    ms: 330,
  },
  {
    id: 'vettel',
    label: 'Sebastian Vettel',
    detail: '2017 Austrian GP (FIA timing data)',
    ms: 369,
  },
];

const SCALE_MIN = 150;
const SCALE_MAX = 420;

function pctForMs(ms) {
  const clamped = Math.max(SCALE_MIN, Math.min(SCALE_MAX, ms));
  return ((clamped - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
}

function findClosest(ms) {
  return DRIVER_BENCHMARKS.reduce((best, item) =>
    Math.abs(item.ms - ms) < Math.abs(best.ms - ms) ? item : best
  );
}

export default function ReactionTimerSection({ onComplete }) {
  const [phase, setPhase] = useState('idle'); // idle | arming | go | done | jump
  const [lights, setLights] = useState(0);
  const [lastMs, setLastMs] = useState(null);
  const [history, setHistory] = useState([]);

  const phaseRef = useRef('idle');
  const goTimeRef = useRef(0);
  const ignoreClickUntilRef = useRef(0);
  const ignorePointerUntilRef = useRef(0);
  const timersRef = useRef([]);

  const syncPhase = (next) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startSequence = useCallback(() => {
    clearTimers();
    setLastMs(null);
    setLights(0);
    ignorePointerUntilRef.current = performance.now() + 200;
    syncPhase('arming');

    for (let i = 1; i <= 5; i += 1) {
      timersRef.current.push(setTimeout(() => setLights(i), i * 540));
    }

    const holdMs = 200 + Math.random() * 2800;
    timersRef.current.push(
      setTimeout(() => {
        setLights(0);
        goTimeRef.current = performance.now();
        syncPhase('go');
      }, 5 * 540 + holdMs)
    );
  }, [clearTimers]);

  const registerReaction = useCallback(() => {
    const now = performance.now();
    if (now < ignorePointerUntilRef.current) return;

    if (phaseRef.current === 'arming') {
      clearTimers();
      setLights(0);
      ignoreClickUntilRef.current = now + 350;
      syncPhase('jump');
      return;
    }

    if (phaseRef.current === 'go') {
      const ms = Math.max(1, Math.round(now - goTimeRef.current));
      setLastMs(ms);
      ignoreClickUntilRef.current = now + 350;
      syncPhase('done');
      if (ms >= 100) {
        setHistory((prev) => [ms, ...prev].slice(0, 5));
        if (onComplete) onComplete();
      }
    }
  }, [clearTimers, onComplete]);

  const handleSectionPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (phaseRef.current === 'arming' || phaseRef.current === 'go') {
      e.preventDefault();
      registerReaction();
    }
  };

  const handleSectionClick = () => {
    if (performance.now() < ignoreClickUntilRef.current) return;
    if (phaseRef.current === 'idle' || phaseRef.current === 'done' || phaseRef.current === 'jump') {
      startSequence();
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (phaseRef.current === 'arming' || phaseRef.current === 'go') {
        e.preventDefault();
        registerReaction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [registerReaction]);

  const bestMs = history.length ? Math.min(...history) : null;
  const activeScore = lastMs !== null && lastMs >= 100 ? lastMs : bestMs;
  const closestDriver = activeScore !== null ? findClosest(activeScore) : null;
  const anticipated = lastMs !== null && lastMs < 100;

  let buttonText = 'Start lights';
  if (phase === 'arming') buttonText = 'Tap anywhere on lights out';
  if (phase === 'go') buttonText = 'Tap anywhere now';
  if (phase === 'jump') buttonText = 'Jump start retry';
  if (phase === 'done') buttonText = 'Try again';

  return (
    <section
      id="reaction-test"
      className={`reaction-band${phase === 'go' ? ' is-go' : ''}${phase === 'jump' ? ' is-jump' : ''}`}
      onPointerDown={handleSectionPointerDown}
      onClick={handleSectionClick}
    >
      <div className="section-wrap">
        <div className="systems-head">
          <div>
            <h2 className="section-title">Lights-out reaction timer</h2>
            <p className="section-sub">
              Tap anywhere in this white area or press Space the instant all five red lights turn off.
            </p>
          </div>
          {bestMs !== null && (
            <div className="reaction-summary tabular">
              <span>Best {bestMs} ms</span>
            </div>
          )}
        </div>

        <div className="reaction-stage">
          <div className="reaction-gantry" role="status" aria-live="polite">
            <div className="gantry-bar">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="gantry-pod">
                  <span
                    className={`gantry-lamp${phase === 'arming' && lights >= n ? ' is-red' : ''}${
                      phase === 'go' ? ' is-go' : ''
                    }`}
                  />
                  <span
                    className={`gantry-lamp${phase === 'arming' && lights >= n ? ' is-red' : ''}${
                      phase === 'go' ? ' is-go' : ''
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="reaction-readout-block">
              <div className="reaction-ms tabular">
                {phase === 'jump'
                  ? 'False start'
                  : phase === 'go'
                    ? 'GO'
                    : lastMs !== null
                      ? `${lastMs} ms`
                      : phase === 'arming'
                        ? 'Hold'
                        : 'Ready'}
              </div>

              <p className="reaction-verdict">
                {phase === 'jump' && 'Too early — tap anywhere to restart.'}
                {anticipated && `Under 100 ms (${lastMs} ms) counts as guessing rather than reacting.`}
                {phase === 'done' && !anticipated && closestDriver && (
                  <>
                    Closest F1 driver: <strong>{closestDriver.label}</strong> ({closestDriver.ms} ms, {closestDriver.detail}).
                  </>
                )}
                {phase === 'idle' && 'Matches your reaction time directly against published F1 driver race starts.'}
                {phase === 'arming' && 'Wait for all five red lights to go out.'}
                {phase === 'go' && 'Tap anywhere now or hit Space.'}
              </p>

              <button
                type="button"
                className={`btn-glow reaction-action-btn${phase === 'go' ? ' is-go' : ''}`}
              >
                <span className="btn-face-clip">
                  <FlipText>{buttonText}</FlipText>
                </span>
              </button>
            </div>
          </div>

          <div className="reaction-scale-card">
            <div className="reaction-scale-labels tabular">
              <span>150 ms (faster)</span>
              <span>420 ms</span>
            </div>

            <div className="reaction-scale-track">
              {DRIVER_BENCHMARKS.map((d) => (
                <div
                  key={d.id}
                  className={`scale-marker is-driver${closestDriver?.id === d.id ? ' is-closest' : ''}`}
                  style={{ left: `${pctForMs(d.ms)}%` }}
                  title={`${d.label}: ${d.ms} ms`}
                />
              ))}
              {activeScore !== null && (
                <div
                  className="scale-user-pin"
                  style={{ left: `${pctForMs(activeScore)}%` }}
                  title={`Your time: ${activeScore} ms`}
                />
              )}
            </div>

            <div className="benchmark-list">
              {DRIVER_BENCHMARKS.map((d) => {
                const isMatch = closestDriver?.id === d.id;
                const diff = activeScore !== null ? activeScore - d.ms : null;
                return (
                  <div key={d.id} className={`benchmark-row${isMatch ? ' is-match' : ''}`}>
                    <div>
                      <span className="benchmark-name">{d.label}</span>
                      <span className="benchmark-detail">{d.detail}</span>
                    </div>
                    <div className="benchmark-right tabular">
                      <span className="benchmark-ms">{d.ms} ms</span>
                      {diff !== null && (
                        <span className={`benchmark-diff${diff <= 0 ? ' is-green' : ' is-red'}`}>
                          {diff === 0 ? 'match' : diff > 0 ? `+${diff} ms` : `${diff} ms`}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="micro-footnote">
              Browser screen refresh adds slight lag compared to real F1 car sensors.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}