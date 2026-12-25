import React, { useEffect, useState } from 'react';

export default function HeroSection({ onStart }) {
  const [lightsPhase, setLightsPhase] = useState(0);

  useEffect(() => {
    if (lightsPhase < 6) {
      const delay = lightsPhase === 5 ? 700 : 420;
      const timer = setTimeout(() => setLightsPhase((p) => p + 1), delay);
      return () => clearTimeout(timer);
    }
  }, [lightsPhase]);

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#0a0a0c] flex flex-col items-center justify-center px-6 select-none">
      {/* Animated speed lines */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
        {[
          { top: '18%', width: '260px', dur: '2.4s', delay: '0s' },
          { top: '34%', width: '180px', dur: '1.9s', delay: '0.4s' },
          { top: '52%', width: '320px', dur: '2.2s', delay: '0.2s' },
          { top: '68%', width: '210px', dur: '1.6s', delay: '0.7s' },
          { top: '82%', width: '290px', dur: '2.6s', delay: '0.1s' },
        ].map((line, i) => (
          <span
            key={i}
            style={{
              top: line.top,
              width: line.width,
              animationDuration: line.dur,
              animationDelay: line.delay,
            }}
            className="absolute -left-80 h-[2px] rounded-full bg-gradient-to-r from-transparent via-red-500 to-white animate-speedline"
          />
        ))}
      </div>

      {/* Red ambient glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[320px] bg-red-600/15 blur-[130px] rounded-full" />

      {/* Starting lights capsule */}
      <button
        onClick={() => setLightsPhase(0)}
        title="Click to replay lights out"
        className="relative z-10 mb-8 flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 py-2 backdrop-blur-md transition hover:border-red-500/60 hover:bg-white/10"
      >
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((num) => {
            const isRed = lightsPhase >= num && lightsPhase < 6;
            const isGreen = lightsPhase === 6;
            return (
              <span
                key={num}
                className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
                  isRed
                    ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                    : isGreen
                    ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]'
                    : 'bg-zinc-700'
                }`}
              />
            );
          })}
        </div>
        <span className="h-3.5 w-[1px] bg-white/20" />
        <span className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-200">
          {lightsPhase === 6 ? 'Lights out & away we go' : 'Formation lap...'}
        </span>
      </button>

      {/* Main Title */}
      <div className="relative z-10 text-center max-w-4xl">
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight uppercase leading-[1.02]">
          How{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-red-500">
            F1 Cars
          </span>{' '}
          Work
        </h1>
        <p className="mt-5 text-base sm:text-lg text-zinc-400 max-w-xl mx-auto">
          Drag wings, open DRS, test ground effect, and explore Formula 1
          engineering from 1950 to today.
        </p>
      </div>

      {/* Side-profile SVG F1 car */}
      <div className="relative z-10 my-10 w-full max-w-2xl animate-float">
        <svg viewBox="0 0 800 180" className="w-full h-auto drop-shadow-[0_12px_30px_rgba(239,68,68,0.25)]">
          <line x1="20" y1="158" x2="780" y2="158" stroke="#3f3f46" strokeWidth="2" strokeDasharray="10 8" />
          <path d="M85 68 L135 68 L128 115 L95 115 Z" fill="#ef4444" />
          <path
            d="M125 118 L240 112 L290 78 L365 78 L420 105 L665 130 L725 138 L725 148 L115 148 Z"
            fill="#f4f4f5"
          />
          <path d="M250 110 L295 78 L345 78 L345 108 Z" fill="#ef4444" />
          <path d="M365 98 Q420 68 475 102" fill="none" stroke="#18181b" strokeWidth="8" strokeLinecap="round" />
          <path d="M670 138 L745 142 L745 150 L660 150 Z" fill="#ef4444" />
          <circle cx="170" cy="130" r="28" fill="#18181b" stroke="#52525b" strokeWidth="4" />
          <circle cx="170" cy="130" r="10" fill="#ef4444" />
          <circle cx="605" cy="132" r="26" fill="#18181b" stroke="#52525b" strokeWidth="4" />
          <circle cx="605" cy="132" r="9" fill="#ef4444" />
        </svg>
      </div>

      {/* CTA */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={onStart}
          className="rounded-full bg-red-600 px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-red-500 active:scale-95"
        >
          Enter the Wind Tunnel →
        </button>
        <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono text-zinc-400">
          ~10 MIN INTERACTIVE
        </span>
      </div>
    </section>
  );
}
