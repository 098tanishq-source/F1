import React from 'react';
import FlipText from './FlipText.jsx';

const BASE = import.meta.env.BASE_URL;

export const LEGEND_RECORDS = [
  {
    id: 'senna',
    short: 'Senna',
    name: 'Ayrton Senna',
    years: '1984 to 1994',
    nationality: 'Brazilian',
    teams: 'Toleman, Lotus, McLaren, Williams',
    image: `${BASE}AS.jpg`,
    pos: '50% 18%',
    stats: [
      { label: 'Championships', value: '3' },
      { label: 'Wins', value: '41' },
      { label: 'Pole positions', value: '65' },
      { label: 'Podiums', value: '80' },
      { label: 'Race starts', value: '161' },
      { label: 'Fastest laps', value: '19' },
    ],
    milestones: [
      {
        period: '1984',
        heading: 'Breakthrough at Monaco',
        detail:
          'Debuted with Toleman at the 1984 Brazilian Grand Prix and stunned the paddock with second place in heavy rain at Monaco.',
      },
      {
        period: '1985 to 1987',
        heading: 'First wins and qualifying mastery at Lotus',
        detail:
          'Took his maiden pole and victory at the 1985 Portuguese Grand Prix. Claimed seven poles in 1985 and eight in 1986 as he built his reputation over one lap.',
      },
      {
        period: '1988',
        heading: 'First title with McLaren-Honda',
        detail:
          'Driving the dominant MP4/4, Senna and Alain Prost won 15 of 16 races. Senna took eight wins and a then-record 13 poles to seal his first title by three points (90 to 87 counted).',
      },
      {
        period: '1990',
        heading: 'Second title after Suzuka showdown',
        detail:
          'Racing the McLaren MP4/5B, Senna clinched his second championship with 78 points against Prost at Ferrari following a dramatic title-deciding clash at Suzuka.',
      },
      {
        period: '1991',
        heading: 'Third and final championship',
        detail:
          'In the V12 manual-gearbox MP4/6, Senna secured second place behind teammate Gerhard Berger at Suzuka to clinch his third title with one round remaining, 22 points clear of Nigel Mansell.',
      },
      {
        period: '1993 to 1994',
        heading: 'Final McLaren win and Williams switch',
        detail:
          'Scored his 41st and final win at the 1993 Australian Grand Prix before joining Williams for 1994, taking his 65th and last pole at the 1994 San Marino Grand Prix.',
      },
    ],
  },
  {
    id: 'schumacher',
    short: 'Schumacher',
    name: 'Michael Schumacher',
    years: '1991 to 2006, 2010 to 2012',
    nationality: 'German',
    teams: 'Jordan, Benetton, Ferrari, Mercedes',
    image: `${BASE}MS.jpg`,
    pos: '50% 48%',
    stats: [
      { label: 'Championships', value: '7' },
      { label: 'Wins', value: '91' },
      { label: 'Pole positions', value: '68' },
      { label: 'Podiums', value: '155' },
      { label: 'Race starts', value: '306' },
      { label: 'Fastest laps', value: '77' },
    ],
    milestones: [
      {
        period: '1991 to 1992',
        heading: 'Instant impact and first win at Spa',
        detail:
          'Qualified seventh on debut with Jordan at the 1991 Belgian Grand Prix without having driven Spa before, moved to Benetton for the next race, and won his first Grand Prix in the rain at Spa a year later.',
      },
      {
        period: '1994',
        heading: 'First title by a single point',
        detail:
          'Entered the final round in Adelaide leading Damon Hill by one point. A collision eliminated both contenders, handing Benetton and Schumacher his first World Drivers Championship.',
      },
      {
        period: '1995',
        heading: 'Back-to-back with Renault power',
        detail:
          'Switching to Renault engines, Schumacher defended his crown decisively, finishing 30 points ahead of Hill despite handling challenges with the B195 chassis.',
      },
      {
        period: '2000',
        heading: 'Ending Ferrari’s 21-year drought',
        detail:
          'After rebuilding Ferrari from 1996, Schumacher won nine races including the penultimate round at Suzuka to secure Ferrari’s first Drivers title since 1979, beating Mika Hakkinen by 19 points.',
      },
      {
        period: '2001 to 2003',
        heading: 'Benchmark consistency',
        detail:
          'Captured three more consecutive titles. In 2002 he finished on the podium in all 17 races (a standing record) and wrapped up the championship with six rounds left.',
      },
      {
        period: '2004',
        heading: 'Seventh title and F2004 dominance',
        detail:
          'Won 13 races and scored 148 points in the Ferrari F2004, sealing a record-setting seventh title at the Belgian Grand Prix where his career had begun.',
      },
    ],
  },
  {
    id: 'hamilton',
    short: 'Hamilton',
    name: 'Lewis Hamilton',
    years: '2007 to present',
    nationality: 'British',
    teams: 'McLaren, Mercedes, Ferrari',
    image: `${BASE}HL.jpg`,
    pos: '50% 76%',
    stats: [
      { label: 'Championships', value: '7' },
      { label: 'Wins', value: '106' },
      { label: 'Pole positions', value: '105' },
      { label: 'Podiums', value: '209' },
      { label: 'Race starts', value: '403' },
      { label: 'Fastest laps', value: '70' },
    ],
    milestones: [
      {
        period: '2007',
        heading: 'Record-setting McLaren debut',
        detail:
          'Signed by McLaren’s young driver programme in 1998 after winning junior titles culminating in the 2006 GP2 crown, he claimed his maiden F1 win at the 2007 Canadian Grand Prix.',
      },
      {
        period: '2008',
        heading: 'First title at McLaren',
        detail:
          'Clinched his first World Championship in his second season, becoming the first British driver to win the title since Damon Hill in 1996.',
      },
      {
        period: '2014 to 2015',
        heading: 'Turbo-hybrid breakthrough at Mercedes',
        detail:
          'After replacing Schumacher at Mercedes for 2013, Hamilton mastered the new 1.6L V6 hybrid rules to claim back-to-back titles in 2014 and 2015 ahead of teammate Nico Rosberg.',
      },
      {
        period: '2017 to 2019',
        heading: 'Three straight against Ferrari and Red Bull',
        detail:
          'Rebounded from finishing runner-up in 2016 (despite 10 wins) to secure three consecutive championships with relentless consistency, tyre control, and hybrid energy management.',
      },
      {
        period: '2020',
        heading: 'Equalling seven titles in the rain',
        detail:
          'Driving the Mercedes W11, Hamilton sealed his record-equalling seventh championship with a victory at the rain-hit Turkish Grand Prix with three races to spare, 124 points ahead of Valtteri Bottas.',
      },
      {
        period: '2025 to 2026',
        heading: 'Ferrari chapter and 403 starts',
        detail:
          'Moved to Scuderia Ferrari for 2025, adding his 106th victory at the 2026 Barcelona-Catalunya Grand Prix and reaching 403 career starts through the 2026 Abu Dhabi Grand Prix.',
      },
    ],
  },
];

export default function LegendsArchive({ activeId, onSelect }) {
  const driver = LEGEND_RECORDS.find((d) => d.id === activeId) || LEGEND_RECORDS[0];

  return (
    <section id="legends-archive" className="archive-section">
      {LEGEND_RECORDS.map((d) => (
        <img
          key={`arch-bg-${d.id}`}
          src={d.image}
          alt=""
          aria-hidden="true"
          style={{ objectPosition: d.pos }}
          className={`archive-bg${d.id === driver.id ? ' is-active' : ''}`}
        />
      ))}
      <div className="archive-scrim" />

      <div className="section-wrap archive-inner">
        <div className="archive-head">
          <div>
            <h2 className="section-title">How the legends earned it</h2>
            <p className="section-sub">
              Career totals and championship milestones adapted from Wikipedia records (updated through December 2026).
            </p>
          </div>

          <div className="archive-tabs" role="tablist" aria-label="Choose driver record">
            {LEGEND_RECORDS.map((d) => (
              <button
                type="button"
                key={d.id}
                role="tab"
                aria-selected={d.id === driver.id}
                onClick={() => onSelect(d.id)}
                className={`btn-glow archive-tab${d.id === driver.id ? ' is-active' : ''}`}
              >
                <span className="btn-face-clip">
                  <FlipText>{d.short}</FlipText>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div key={driver.id} className="archive-panel">
          <div className="archive-top-grid">
            <div className="archive-portrait-wrap">
              <img
                src={driver.image}
                alt={driver.name}
                style={{ objectPosition: driver.pos }}
                className="archive-portrait"
              />
            </div>

            <div className="archive-bio">
              <h3 className="archive-name">{driver.name}</h3>
              <p className="archive-meta">
                {driver.nationality} · Active {driver.years} · {driver.teams}
              </p>

              <div className="archive-stats">
                {driver.stats.map((s) => (
                  <div key={s.label} className="archive-stat">
                    <span className="archive-stat-val tabular">{s.value}</span>
                    <span className="archive-stat-label">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="archive-milestones">
            {driver.milestones.map((m, idx) => (
              <article
                key={m.period}
                className="archive-milestone"
                style={{ '--m-delay': `${idx * 55}ms` }}
              >
                <p className="archive-period tabular">{m.period}</p>
                <h4 className="archive-milestone-title">{m.heading}</h4>
                <p className="archive-milestone-desc">{m.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}