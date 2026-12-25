import React, { useState } from 'react';

const LEGENDS = [
  {
    name: 'Ayrton Senna',
    car: 'McLaren MP4/4 (1988)',
    titles: 3,
    accent: 'text-amber-400',
    border: 'border-amber-400/50',
    trait: 'Throttle-blipping mid-corner to keep the turbo spooled and razor-sharp wet-weather feel.',
  },
  {
    name: 'Michael Schumacher',
    car: 'Ferrari F2004 (2004)',
    titles: 7,
    accent: 'text-red-500',
    border: 'border-red-500/50',
    trait: 'Relentless consistency, late braking, and turning a race team into an engineering machine.',
  },
  {
    name: 'Lewis Hamilton',
    car: 'Mercedes W11 (2020)',
    titles: 7,
    accent: 'text-teal-400',
    border: 'border-teal-400/50',
    trait: 'Mastery of tyre management, braking modulation, and hybrid-era energy deployment.',
  },
];

export default function LegendsSection() {
  const [selected, setSelected] = useState(0);
  const active = LEGENDS[selected];

  return (
    <section className="max-w-6xl mx-auto px-6 sm:px-12 py-24 border-t border-white/[0.08]">
      <h2 className="font-display text-2xl sm:text-4xl text-white">
        Drivers who pushed the physics
      </h2>

      <div className="mt-10 grid sm:grid-cols-3 gap-5">
        {LEGENDS.map((legend, i) => (
          <button
            key={legend.name}
            onClick={() => setSelected(i)}
            className={`text-left rounded-2xl border p-6 transition-colors duration-200 ${
              selected === i
                ? `bg-[var(--surface-elevated)] ${legend.border}`
                : 'bg-[var(--surface)] border-white/[0.08] hover:border-white/25'
            }`}
          >
            <p className={`text-sm tabular ${legend.accent}`}>
              {legend.titles}x World Champion
            </p>
            <h3 className="text-xl font-semibold text-white mt-2">{legend.name}</h3>
            <p className="text-sm text-zinc-400 mt-1">{legend.car}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[var(--surface)] p-8">
        <p className="text-sm text-zinc-400">Signature driving trait</p>
        <p className="mt-2 text-base text-zinc-100 leading-relaxed max-w-[62ch]">
          {active.trait}
        </p>
      </div>
    </section>
  );
}