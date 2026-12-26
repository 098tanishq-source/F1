import React from 'react';
import FlipText from './FlipText.jsx';
import TelemetryCompare from './TelemetryCompare.jsx';
import DriverPortrait from './DriverPortrait.jsx';

const BASE = import.meta.env.BASE_URL;

export const LEGEND_RECORDS = [
  {
    id: 'senna',
    short: 'Senna',
    name: 'Ayrton Senna',
    number: '12',
    initials: 'AS',
    car: 'McLaren MP4/4 (1988)',
    titles: '3x World Champion',
    desc: 'Throttle-blipping mid-corner to keep the turbo spooled and razor-sharp precision on wet tarmac.',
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
          'Debuted with Toleman in Brazil and surged from 13th to second in heavy rain at Monaco before the race was red-flagged.',
      },
      {
        period: '1985 to 1987',
        heading: 'Qualifying mastery at Lotus',
        detail:
          'Claimed his maiden pole and win at the 1985 Portuguese GP, setting seven poles in 1985 and eight in 1986.',
      },
      {
        period: '1988',
        heading: 'First title with McLaren-Honda',
        detail:
          'Won eight races in the dominant MP4/4 alongside Alain Prost to seal his first Drivers Championship.',
      },
      {
        period: '1990',
        heading: 'Second title at Suzuka',
        detail:
          'Racing the McLaren MP4/5B, clinched his second title in a tense showdown against Ferrari and Prost.',
      },
      {
        period: '1991',
        heading: 'Third championship in the V12',
        detail:
          'Secured his third crown at Suzuka in the manual-gearbox MP4/6 with a round to spare.',
      },
      {
        period: '1993 to 1994',
        heading: 'Final win and Williams switch',
        detail:
          'Took his 41st win at the 1993 Australian GP and his 65th pole at the 1994 San Marino GP.',
      },
    ],
  },
  {
    id: 'schumacher',
    short: 'Schumacher',
    name: 'Michael Schumacher',
    number: '01',
    initials: 'MS',
    car: 'Ferrari F2004 (2004)',
    titles: '7x World Champion',
    desc: 'Relentless race pace, late braking, and turning Ferrari into a methodical engineering machine.',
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
        heading: 'Jordan debut and first Spa win',
        detail:
          'Debuted at the 1991 Belgian GP, switched immediately to Benetton, and won his maiden Grand Prix at Spa in 1992.',
      },
      {
        period: '1994',
        heading: 'First title with Benetton',
        detail:
          'Wrapped up his first World Drivers Championship by a single point over Damon Hill in Adelaide.',
      },
      {
        period: '1995',
        heading: 'Back-to-back titles',
        detail:
          'Defended the crown cleanly with Renault power, finishing 30 points ahead of Hill.',
      },
      {
        period: '2000',
        heading: 'Ending Ferrari’s 21-year wait',
        detail:
          'After rebuilding the team from 1996, won at Suzuka to give Ferrari its first Drivers title since 1979.',
      },
      {
        period: '2001 to 2003',
        heading: 'Consistency benchmark',
        detail:
          'Collected three more consecutive titles, standing on the podium in every single race of 2002.',
      },
      {
        period: '2004',
        heading: 'Seventh title in the F2004',
        detail:
          'Dominated with 13 victories to seal a record seventh championship at Spa-Francorchamps.',
      },
    ],
  },
  {
    id: 'hamilton',
    short: 'Hamilton',
    name: 'Lewis Hamilton',
    number: '44',
    initials: 'LH',
    car: 'Mercedes W11 (2020)',
    titles: '7x World Champion',
    desc: 'Mastery of tyre preservation, smooth trail-braking, and hybrid-era energy deployment.',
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
        heading: 'Record rookie season',
        detail:
          'Opened his McLaren debut with nine straight podiums and took his first win at the Canadian GP.',
      },
      {
        period: '2008',
        heading: 'First championship at McLaren',
        detail:
          'Became the first British champion since Damon Hill in 1996 in just his second F1 campaign.',
      },
      {
        period: '2014 to 2015',
        heading: 'Turbo-hybrid breakthrough',
        detail:
          'Mastered Mercedes’ 1.6L V6 hybrid package to capture consecutive titles ahead of Nico Rosberg.',
      },
      {
        period: '2017 to 2019',
        heading: 'Three titles in a row',
        detail:
          'Turned tyre control and race execution into three straight championships after his 2016 runner-up year.',
      },
      {
        period: '2020',
        heading: 'Seventh title in Turkey',
        detail:
          'Equalled Schumacher’s seven crowns with a wet-weather drive in Istanbul, finishing 124 points clear.',
      },
      {
        period: '2025 to 2026',
        heading: 'Ferrari chapter',
        detail:
          'Added win 106 at the 2026 Barcelona-Catalunya GP and reached 403 starts, finishing 5th overall in 2026 (283 pts).',
      },
    ],
  },
  {
    id: 'verstappen',
    short: 'Verstappen',
    name: 'Max Verstappen',
    number: '03',
    initials: 'MV',
    car: 'Red Bull RB19 (2023)',
    titles: '4x World Champion',
    desc: 'Razor-edged nose control on entry, fearless overtakes, and relentless qualifying consistency.',
    years: '2015 to present',
    nationality: 'Dutch',
    teams: 'Toro Rosso, Red Bull Racing',
    image: `${BASE}MV.jpg`,
    pos: '50% 22%',
    stats: [
      { label: 'Championships', value: '4' },
      { label: 'Wins', value: '76' },
      { label: 'Pole positions', value: '51' },
      { label: 'Podiums', value: '141' },
      { label: 'Race starts', value: '256' },
      { label: 'Fastest laps', value: '39' },
    ],
    milestones: [
      {
        period: '2015',
        heading: 'Youngest F1 starter ever',
        detail:
          'Entered Formula 1 with Toro Rosso at age 17 after a dominant karting career and Formula Three season.',
      },
      {
        period: '2016',
        heading: 'Youngest Grand Prix winner',
        detail:
          'Promoted mid-season to Red Bull Racing and won on debut at the Spanish Grand Prix.',
      },
      {
        period: '2021',
        heading: 'First World Championship',
        detail:
          'Defeated Lewis Hamilton in a season-long duel to become the first Dutch Formula 1 champion.',
      },
      {
        period: '2022 to 2023',
        heading: 'Record-breaking consecutive titles',
        detail:
          'Mastered the ground-effect rules, carrying number 1 to back-to-back dominant championships.',
      },
      {
        period: '2024',
        heading: 'Fourth straight crown',
        detail:
          'Wrapped up his fourth consecutive Drivers Championship despite tougher mid-season car balance.',
      },
      {
        period: '2025 to 2026',
        heading: '76 wins and runner-up finishes',
        detail:
          'Finished runner-up to Lando Norris in 2025 and to Andrea Kimi Antonelli in 2026 (341 pts), winning the 2026 Abu Dhabi finale.',
      },
    ],
  },
  {
    id: 'vettel',
    short: 'Vettel',
    name: 'Sebastian Vettel',
    number: '05',
    initials: 'SV',
    car: 'Red Bull RB9 (2013)',
    titles: '4x World Champion',
    desc: 'Blown-diffuser confidence, early corner rotation, and clinical control from pole position.',
    years: '2007 to 2022',
    nationality: 'German',
    teams: 'BMW Sauber, Toro Rosso, Red Bull, Ferrari, Aston Martin',
    image: `${BASE}SV.jpg`,
    pos: '50% 22%',
    stats: [
      { label: 'Championships', value: '4' },
      { label: 'Wins', value: '53' },
      { label: 'Pole positions', value: '57' },
      { label: 'Podiums', value: '122' },
      { label: 'Race starts', value: '299' },
      { label: 'Fastest laps', value: '38' },
    ],
    milestones: [
      {
        period: '2007 to 2008',
        heading: 'Maiden pole and win at Monza',
        detail:
          'Debuted at the 2007 US GP for BMW Sauber, then won from pole in the rain at the 2008 Italian GP with Toro Rosso.',
      },
      {
        period: '2009',
        heading: 'Red Bull’s first victory',
        detail:
          'Gave Red Bull Racing its maiden pole and win in China and closed the season as championship runner-up.',
      },
      {
        period: '2010',
        heading: 'First title in Abu Dhabi',
        detail:
          'Entered the finale 15 points behind Fernando Alonso and won from pole to seal his first title.',
      },
      {
        period: '2011 to 2012',
        heading: 'Back-to-back and third crown',
        detail:
          'Secured his second title in 2011 and defended again in 2012 across a tight title battle.',
      },
      {
        period: '2013',
        heading: 'Nine straight victories',
        detail:
          'Closed out the 2013 season with nine consecutive wins to capture his fourth straight World Championship.',
      },
      {
        period: '2015 to 2022',
        heading: 'Ferrari wins and farewell',
        detail:
          'Took his first Ferrari victory in Malaysia 2015, last win in Singapore 2019, and retired after Abu Dhabi 2022.',
      },
    ],
  },
  {
    id: 'raikkonen',
    short: 'Räikkönen',
    name: 'Kimi Räikkönen',
    number: '07',
    initials: 'KR',
    car: 'Ferrari F2007 (2007)',
    titles: '1x World Champion',
    desc: 'Quiet, natural car feel, surgical front-end precision, and unflappable calm under pressure.',
    years: '2001 to 2009, 2012 to 2021',
    nationality: 'Finnish',
    teams: 'Sauber, McLaren, Ferrari, Lotus, Alfa Romeo',
    image: `${BASE}KR.jpg`,
    pos: '50% 20%',
    stats: [
      { label: 'Championships', value: '1' },
      { label: 'Wins', value: '21' },
      { label: 'Pole positions', value: '18' },
      { label: 'Podiums', value: '103' },
      { label: 'Race starts', value: '349' },
      { label: 'Fastest laps', value: '46' },
    ],
    milestones: [
      {
        period: '2001',
        heading: 'Fast-tracked to Sauber',
        detail:
          'Graduated swiftly into Formula 1 with Sauber, helping the team finish fourth in the Constructors standings.',
      },
      {
        period: '2003',
        heading: 'First win in Malaysia',
        detail:
          'Claimed his maiden Grand Prix victory at Sepang with McLaren and finished two points shy of Schumacher.',
      },
      {
        period: '2005',
        heading: 'Relentless speed at McLaren',
        detail:
          'Challenged Fernando Alonso for the title in the MP4-20, finishing championship runner-up.',
      },
      {
        period: '2007',
        heading: 'Champion by a single point',
        detail:
          'Entered the season finale third in the points and snatched the title for Ferrari, 110 points to Hamilton and Alonso’s 109.',
      },
      {
        period: '2012 to 2013',
        heading: 'Lotus comeback',
        detail:
          'Returned from rallying to score regular podiums and victories in black-and-gold Lotus machinery.',
      },
      {
        period: '2018 to 2021',
        heading: '21st win and 349 starts',
        detail:
          'Scored his final victory at the 2018 United States GP before closing his career with Alfa Romeo in 2021.',
      },
    ],
  },
];

export default function LegendsArchive({ activeId, onSelect, onBlindSolved }) {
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
          onError={(e) => {
            e.currentTarget.style.opacity = '0';
          }}
          className={`archive-bg${d.id === driver.id ? ' is-active' : ''}`}
        />
      ))}
      <div className="archive-scrim" />

      <div className="section-wrap archive-inner">
        <div className="archive-head">
          <div>
            <h2 className="section-title">How the legends earned it</h2>
            <p className="section-sub">
              Career totals and milestones adapted from Wikipedia and Formula 1 records (updated December 2026).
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
              <DriverPortrait driver={driver} className="archive-portrait" />
            </div>

            <div className="archive-bio">
              <h3 className="archive-name">{driver.name}</h3>
              <p className="archive-meta">
                <span>{driver.nationality}</span>
                <span>Active {driver.years}</span>
                <span>{driver.teams}</span>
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
                style={{ '--m-delay': `${idx * 70}ms` }}
              >
                <p className="archive-period tabular">{m.period}</p>
                <h4 className="archive-milestone-title">{m.heading}</h4>
                <p className="archive-milestone-desc">{m.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <TelemetryCompare onBlindSolved={onBlindSolved} />
      </div>
    </section>
  );
}