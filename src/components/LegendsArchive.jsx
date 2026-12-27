import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TelemetryCompare from './TelemetryCompare.jsx';
import './LegendsArchive.css';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;
const AUTO_CYCLE_MS = 6000;

export const LEGEND_RECORDS = [
  {
    id: 'senna',
    short: 'Senna',
    name: 'Ayrton Senna',
    subtitle: 'The Rainmaster',
    number: '12',
    initials: 'AS',
    team: 'McLaren-Honda',
    teamColor: '#FF8000',
    quote: 'On a given day, I think I can beat anybody.',
    car: 'McLaren MP4/4 (1988)',
    titles: '3x World Champion',
    desc: 'Throttle-blipping mid-corner to keep the turbo spooled and razor-sharp precision on wet tarmac across a defining McLaren-Honda era.',
    styleNote: 'Low-line McLaren MP4/4 chassis paired with aggressive wet-weather weight transfer and rapid manual shifts.',
    years: '1984 to 1994',
    nationality: 'Brazilian',
    teams: 'Toleman, Lotus, McLaren, Williams',
    image: `${BASE}AS.jpg`,
    cutoutPng: `${BASE}drivers-cutout/AS-cutout.png`,
    cutoutJpg: `${BASE}drivers-cutout/AS-cutout.jpg`,
    bgImage: `${BASE}background/AS-bg.jpg`,
    wdcImage: `${BASE}trophies/ASWDC.jpg`,
    pos: '50% 18%',
    wdcClinch: '1991 Japanese GP',
    trait: 'Mid-corner throttle blip',
    stats: [
      { label: 'Championships', value: '3' },
      { label: 'Wins', value: '41' },
      { label: 'Pole positions', value: '65' },
      { label: 'Podiums', value: '80' },
      { label: 'Race starts', value: '161' },
      { label: 'Fastest laps', value: '19' },
    ],
    milestones: [
      { period: '1984', heading: 'Breakthrough at Monaco', detail: 'Debuted with Toleman in Brazil and surged from 13th to second in heavy rain at Monaco before the race was red-flagged.' },
      { period: '1985 to 1987', heading: 'Qualifying mastery at Lotus', detail: 'Claimed his maiden pole and win at the 1985 Portuguese GP, setting seven poles in 1985 and eight in 1986.' },
      { period: '1988', heading: 'First title with McLaren-Honda', detail: 'Won eight races in the dominant MP4/4 alongside Alain Prost to seal his first Drivers Championship.' },
      { period: '1990', heading: 'Second title at Suzuka', detail: 'Racing the McLaren MP4/5B, clinched his second title in a tense showdown against Ferrari and Prost.' },
      { period: '1991', heading: 'Third championship in the V12', detail: 'Secured his third crown at Suzuka in the manual-gearbox MP4/6 with a round to spare.' },
      { period: '1993 to 1994', heading: 'Final win and Williams switch', detail: 'Took his 41st win at the 1993 Australian GP and his 65th pole at the 1994 San Marino GP.' },
    ],
  },
  {
    id: 'schumacher',
    short: 'Schumacher',
    name: 'Michael Schumacher',
    subtitle: 'The Red Baron',
    number: '01',
    initials: 'MS',
    team: 'Scuderia Ferrari',
    teamColor: '#FF2800',
    quote: 'You have to be prepared to work harder than anyone else.',
    car: 'Ferrari F2004 (2004)',
    titles: '7x World Champion',
    desc: 'Relentless race pace, late braking, and turning Scuderia Ferrari into a methodical, record-setting engineering machine.',
    styleNote: 'Ferrari F2004 V10 paired with sprint-pace stints, supreme stamina, and left-foot brake balancing.',
    years: '1991 to 2006, 2010 to 2012',
    nationality: 'German',
    teams: 'Jordan, Benetton, Ferrari, Mercedes',
    image: `${BASE}MS.jpg`,
    cutoutPng: `${BASE}drivers-cutout/MS-cutout.png`,
    cutoutJpg: `${BASE}drivers-cutout/MS-cutout.jpg`,
    bgImage: `${BASE}background/MS-bg.jpg`,
    wdcImage: `${BASE}trophies/MSWDCjpg.jpg`,
    pos: '50% 30%',
    wdcClinch: '2004 Belgian GP',
    trait: 'Late hard braking',
    stats: [
      { label: 'Championships', value: '7' },
      { label: 'Wins', value: '91' },
      { label: 'Pole positions', value: '68' },
      { label: 'Podiums', value: '155' },
      { label: 'Race starts', value: '306' },
      { label: 'Fastest laps', value: '77' },
    ],
    milestones: [
      { period: '1991 to 1992', heading: 'Jordan debut and first Spa win', detail: 'Debuted at the 1991 Belgian GP, switched immediately to Benetton, and won his maiden Grand Prix at Spa in 1992.' },
      { period: '1994', heading: 'First title with Benetton', detail: 'Wrapped up his first World Drivers Championship by a single point over Damon Hill in Adelaide.' },
      { period: '1995', heading: 'Back-to-back titles', detail: 'Defended the crown cleanly with Renault power, finishing 30 points ahead of Hill.' },
      { period: '2000', heading: 'Ending Ferrari’s 21-year wait', detail: 'After rebuilding the team from 1996, won at Suzuka to give Ferrari its first Drivers title since 1979.' },
      { period: '2001 to 2003', heading: 'Consistency benchmark', detail: 'Collected three more consecutive titles, standing on the podium in every single race of 2002.' },
      { period: '2004', heading: 'Seventh title in the F2004', detail: 'Dominated with 13 victories to seal a record seventh championship at Spa-Francorchamps.' },
    ],
  },
  {
    id: 'hamilton',
    short: 'Hamilton',
    name: 'Sir Lewis Hamilton',
    subtitle: 'Car No. 44',
    number: '44',
    initials: 'LH',
    team: 'Mercedes-AMG Petronas',
    teamColor: '#00D2BE',
    quote: 'Crowned with the name of the Silver Arrow, dominating the hybrid era.',
    car: 'Mercedes W11 (2020)',
    titles: '7x World Champion',
    desc: 'Mastery of tyre preservation, smooth trail-braking, and hybrid-era energy deployment across 106 Grand Prix victories.',
    styleNote: 'Mercedes-AMG W11 benchmark paired with delicate throttle release and wet-weather tyre sensitivity.',
    years: '2007 to present',
    nationality: 'British',
    teams: 'McLaren, Mercedes, Ferrari',
    image: `${BASE}HL.jpg`,
    cutoutPng: `${BASE}drivers-cutout/LH-cutout.png`,
    cutoutJpg: `${BASE}drivers-cutout/LH-cutout.jpg`,
    bgImage: `${BASE}background/LH-bg.jpg`,
    wdcImage: `${BASE}trophies/LHWDC.jpg`,
    pos: '50% 24%',
    wdcClinch: '2020 Turkish GP',
    trait: 'Smooth trail-braking',
    stats: [
      { label: 'Championships', value: '7' },
      { label: 'Wins', value: '106' },
      { label: 'Pole positions', value: '105' },
      { label: 'Podiums', value: '209' },
      { label: 'Race starts', value: '403' },
      { label: 'Fastest laps', value: '70' },
    ],
    milestones: [
      { period: '2007', heading: 'Record rookie season', detail: 'Opened his McLaren debut with nine straight podiums and took his first win at the Canadian GP.' },
      { period: '2008', heading: 'First championship at McLaren', detail: 'Became the first British champion since Damon Hill in 1996 in just his second F1 campaign.' },
      { period: '2014 to 2015', heading: 'Turbo-hybrid breakthrough', detail: 'Mastered Mercedes’ 1.6L V6 hybrid package to capture consecutive titles ahead of Nico Rosberg.' },
      { period: '2017 to 2019', heading: 'Three titles in a row', detail: 'Turned tyre control and race execution into three straight championships after his 2016 runner-up year.' },
      { period: '2020', heading: 'Seventh title in Turkey', detail: 'Equalled Schumacher’s seven crowns with a wet-weather drive in Istanbul, finishing 124 points clear.' },
      { period: '2025 to 2026', heading: 'Ferrari chapter', detail: 'Added win 106 at the 2026 Barcelona-Catalunya GP and reached 403 starts, finishing 5th overall in 2026 (283 pts).' },
    ],
  },
  {
    id: 'verstappen',
    short: 'Verstappen',
    name: 'Max Verstappen',
    subtitle: 'Car No. 03',
    number: '03',
    initials: 'MV',
    team: 'Oracle Red Bull Racing',
    teamColor: '#DC0000',
    quote: 'Every single lap is about finding the limit and staying right on it.',
    car: 'Red Bull RB19 (2023)',
    titles: '4x World Champion',
    desc: 'Razor-edged nose control on entry, fearless wheel-to-wheel overtakes, and relentless qualifying consistency.',
    styleNote: 'Ultra-pointy Red Bull RB19 front end tuned for crisp V-line apex rotation and traction.',
    years: '2015 to present',
    nationality: 'Dutch',
    teams: 'Toro Rosso, Red Bull Racing',
    image: `${BASE}MV.jpg`,
    cutoutPng: `${BASE}drivers-cutout/MV-cutout.png`,
    cutoutJpg: `${BASE}drivers-cutout/MV-cutout.jpg`,
    bgImage: `${BASE}background/MV-bg.jpg`,
    wdcImage: `${BASE}trophies/MVWDC.jpg`,
    pos: '50% 18%',
    wdcClinch: '2024 Las Vegas GP',
    trait: 'Sharp V-line rotation',
    stats: [
      { label: 'Championships', value: '4' },
      { label: 'Wins', value: '76' },
      { label: 'Pole positions', value: '51' },
      { label: 'Podiums', value: '141' },
      { label: 'Race starts', value: '256' },
      { label: 'Fastest laps', value: '39' },
    ],
    milestones: [
      { period: '2015', heading: 'Youngest F1 starter ever', detail: 'Entered Formula 1 with Toro Rosso at age 17 after a dominant karting career and Formula Three season.' },
      { period: '2016', heading: 'Youngest Grand Prix winner', detail: 'Promoted mid-season to Red Bull Racing and won on debut at the Spanish Grand Prix.' },
      { period: '2021', heading: 'First World Championship', detail: 'Defeated Sir Lewis Hamilton in a season-long duel to become the first Dutch Formula 1 champion.' },
      { period: '2022 to 2023', heading: 'Record-breaking consecutive titles', detail: 'Mastered the ground-effect rules, carrying number 1 to back-to-back dominant championships.' },
      { period: '2024', heading: 'Fourth straight crown', detail: 'Wrapped up his fourth consecutive Drivers Championship despite tougher mid-season car balance.' },
      { period: '2025 to 2026', heading: '76 wins and runner-up finishes', detail: 'Finished runner-up to Lando Norris in 2025 and to Andrea Kimi Antonelli in 2026 (341 pts), winning the 2026 Abu Dhabi finale.' },
    ],
  },
  {
    id: 'vettel',
    short: 'Vettel',
    name: 'Sebastian Vettel',
    subtitle: 'Car No. 05',
    number: '05',
    initials: 'SV',
    team: 'Red Bull Racing',
    teamColor: '#3671C6',
    quote: 'When the car is planted on the rear, you can attack every corner.',
    car: 'Red Bull RB9 (2013)',
    titles: '4x World Champion',
    desc: 'Blown-diffuser confidence, early corner rotation, and clinical control from pole position through nine straight wins.',
    styleNote: 'Red Bull RB9 rear aero exploited with early apex throttle to seal exhaust flow through the diffuser.',
    years: '2007 to 2022',
    nationality: 'German',
    teams: 'BMW Sauber, Toro Rosso, Red Bull, Ferrari, Aston Martin',
    image: `${BASE}SV.jpg`,
    cutoutPng: `${BASE}drivers-cutout/SV-cutout.png`,
    cutoutJpg: `${BASE}drivers-cutout/SV-cutout.jpg`,
    bgImage: `${BASE}background/SV-bg.jpg`,
    wdcImage: `${BASE}trophies/SVWDC.jpg`,
    pos: '50% 20%',
    wdcClinch: '2013 Indian GP',
    trait: 'Blown-diffuser traction',
    stats: [
      { label: 'Championships', value: '4' },
      { label: 'Wins', value: '53' },
      { label: 'Pole positions', value: '57' },
      { label: 'Podiums', value: '122' },
      { label: 'Race starts', value: '299' },
      { label: 'Fastest laps', value: '38' },
    ],
    milestones: [
      { period: '2007 to 2008', heading: 'Maiden pole and win at Monza', detail: 'Debuted at the 2007 US GP for BMW Sauber, then won from pole in the rain at the 2008 Italian GP with Toro Rosso.' },
      { period: '2009', heading: 'Red Bull’s first victory', detail: 'Gave Red Bull Racing its maiden pole and win in China and closed the season as championship runner-up.' },
      { period: '2010', heading: 'First title in Abu Dhabi', detail: 'Entered the finale 15 points behind Fernando Alonso and won from pole to seal his first title.' },
      { period: '2011 to 2012', heading: 'Back-to-back and third crown', detail: 'Secured his second title in 2011 and defended again in 2012 across a tight title battle.' },
      { period: '2013', heading: 'Nine straight victories', detail: 'Closed out the 2013 season with nine consecutive wins to capture his fourth straight World Championship.' },
      { period: '2015 to 2022', heading: 'Ferrari wins and farewell', detail: 'Took his first Ferrari victory in Malaysia 2015, last win in Singapore 2019, and retired after Abu Dhabi 2022.' },
    ],
  },
  {
    id: 'raikkonen',
    short: 'Räikkönen',
    name: 'Kimi Räikkönen',
    subtitle: 'The Iceman',
    number: '07',
    initials: 'KR',
    team: 'Scuderia Ferrari',
    teamColor: '#E11D48',
    quote: 'Leave me alone, I know what to do.',
    car: 'Ferrari F2007 (2007)',
    titles: '1x World Champion',
    desc: 'Quiet, natural car feel, surgical front-end precision, and unflappable calm under championship pressure.',
    styleNote: 'Ferrari F2007 chassis paired with gentle steering inputs and minimal front-tyre scrubbing.',
    years: '2001 to 2009, 2012 to 2021',
    nationality: 'Finnish',
    teams: 'Sauber, McLaren, Ferrari, Lotus, Alfa Romeo',
    image: `${BASE}KR.jpg`,
    cutoutPng: `${BASE}drivers-cutout/KR-cutout.png`,
    cutoutJpg: `${BASE}drivers-cutout/KR-cutout.jpg`,
    bgImage: `${BASE}background/KR-bg.jpg`,
    wdcImage: `${BASE}trophies/KRWDC.jpg`,
    pos: '50% 18%',
    wdcClinch: '2007 Brazilian GP',
    trait: 'Natural front-end feel',
    stats: [
      { label: 'Championships', value: '1' },
      { label: 'Wins', value: '21' },
      { label: 'Pole positions', value: '18' },
      { label: 'Podiums', value: '103' },
      { label: 'Race starts', value: '349' },
      { label: 'Fastest laps', value: '46' },
    ],
    milestones: [
      { period: '2001', heading: 'Fast-tracked to Sauber', detail: 'Graduated swiftly into Formula 1 with Sauber, helping the team finish fourth in the Constructors standings.' },
      { period: '2003', heading: 'First win in Malaysia', detail: 'Claimed his maiden Grand Prix victory at Sepang with McLaren and finished two points shy of Schumacher.' },
      { period: '2005', heading: 'Relentless speed at McLaren', detail: 'Challenged Fernando Alonso for the title in the MP4-20, finishing championship runner-up.' },
      { period: '2007', heading: 'Champion by a single point', detail: 'Entered the season finale third in the points and snatched the title for Ferrari, 110 points to Hamilton and Alonso’s 109.' },
      { period: '2012 to 2013', heading: 'Lotus comeback', detail: 'Returned from rallying to score regular podiums and victories in black-and-gold Lotus machinery.' },
      { period: '2018 to 2021', heading: '21st win and 349 starts', detail: 'Scored his final victory at the 2018 United States GP before closing his career with Alfa Romeo in 2021.' },
    ],
  },
];

const VIEW_MODES = [
  { code: '01', label: 'Cutout' },
  { code: '02', label: 'Poster' },
  { code: '03', label: 'WDC' },
];

const cutoutCache = new Map();

function stripWhiteBackdropCanvas(img) {
  const maxDim = 820;
  const natW = img.naturalWidth || 1;
  const natH = img.naturalHeight || 1;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const samples = [];
  const stepX = Math.max(1, Math.floor(w / 32));
  const stepY = Math.max(1, Math.floor(h / 32));
  for (let x = 0; x < w; x += stepX) {
    const i = x * 4;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  for (let y = 0; y < Math.floor(h * 0.55); y += stepY) {
    const l = y * w * 4;
    const r = (y * w + (w - 1)) * 4;
    samples.push([data[l], data[l + 1], data[l + 2]]);
    samples.push([data[r], data[r + 1], data[r + 2]]);
  }
  const med = (c) => {
    const v = samples.map((s) => s[c]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const mr = med(0), mg = med(1), mb = med(2);
  const lum = 0.299 * mr + 0.587 * mg + 0.114 * mb;
  const sat = Math.max(mr, mg, mb) - Math.min(mr, mg, mb);
  if (lum < 214 || sat > 26) return null;

  const total = w * h;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  const isBg = (p) => {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const distSq = (r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const pSat = maxC - minC;
    const pLum = 0.299 * r + 0.587 * g + 0.114 * b;
    return (distSq <= 576 && pSat <= 20) || (pLum >= 240 && pSat <= 14);
  };

  const seed = (x, y) => {
    const p = y * w + x;
    if (!visited[p]) {
      visited[p] = 1;
      if (isBg(p)) { bg[p] = 1; queue[tail++] = p; }
    }
  };
  for (let x = 0; x < w; x += 1) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y += 1) { seed(0, y); seed(w - 1, y); }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w, y = (p - x) / w;
    if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; if (isBg(p - 1)) { bg[p - 1] = 1; queue[tail++] = p - 1; } }
    if (x < w - 1 && !visited[p + 1]) { visited[p + 1] = 1; if (isBg(p + 1)) { bg[p + 1] = 1; queue[tail++] = p + 1; } }
    if (y > 0 && !visited[p - w]) { visited[p - w] = 1; if (isBg(p - w)) { bg[p - w] = 1; queue[tail++] = p - w; } }
    if (y < h - 1 && !visited[p + w]) { visited[p + w] = 1; if (isBg(p + w)) { bg[p + w] = 1; queue[tail++] = p + w; } }
  }

  for (let p = 0; p < total; p += 1) {
    if (bg[p]) data[p * 4 + 3] = 0;
  }

  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const p = y * w + x;
      if (bg[p]) continue;
      const adj = bg[p - 1] + bg[p + 1] + bg[p - w] + bg[p + w];
      if (!adj) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const pSat = Math.max(r, g, b) - Math.min(r, g, b);
      const pLum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (pLum > 208 && pSat < 26) data[i + 3] = 56;
      else if (pLum > 175 && pSat < 24 && adj >= 2) {
        data[i + 3] = 140;
        data[i] = Math.round(r * 0.72);
        data[i + 1] = Math.round(g * 0.72);
        data[i + 2] = Math.round(b * 0.72);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

function useBrowserCutout(pngUrl, jpgUrl, fallbackUrl) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let active = true;
    const candidates = [pngUrl, jpgUrl, fallbackUrl].filter(Boolean);

    const tryLoad = (url) =>
      new Promise((resolve, reject) => {
        if (cutoutCache.has(url)) {
          resolve(cutoutCache.get(url));
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          let finalUrl = url;
          if (!url.toLowerCase().endsWith('.png')) {
            try {
              const stripped = stripWhiteBackdropCanvas(img);
              if (stripped) finalUrl = stripped;
            } catch {
              finalUrl = url;
            }
          }
          cutoutCache.set(url, finalUrl);
          resolve(finalUrl);
        };
        img.onerror = () => reject(new Error('load-failed'));
        img.src = url;
      });

    (async () => {
      for (const url of candidates) {
        try {
          const resolved = await tryLoad(url);
          if (active) {
            setSrc(resolved);
            return;
          }
        } catch {
          // Try next fallback
        }
      }
    })();

    return () => { active = false; };
  }, [pngUrl, jpgUrl, fallbackUrl]);

  return src;
}

function BentoHeroVisual({ driver, viewMode }) {
  const cutoutSrc = useBrowserCutout(driver.cutoutPng, driver.cutoutJpg, driver.image);

  if (viewMode === 1) {
    return (
      <img
        key={`${driver.id}-car`}
        src={driver.bgImage}
        alt={`${driver.name} ${driver.car}`}
        className="lb-hero-main-img"
        style={{ objectPosition: '50% 50%' }}
        onError={(e) => { e.currentTarget.src = driver.image; }}
      />
    );
  }

  if (viewMode === 2) {
    return (
      <img
        key={`${driver.id}-wdc`}
        src={driver.wdcImage}
        alt={`${driver.name} ${driver.wdcClinch} celebration`}
        className="lb-hero-main-img"
        style={{ objectPosition: '50% 24%' }}
        onError={(e) => { e.currentTarget.src = driver.image; }}
      />
    );
  }

  return (
    <>
      <img
        src={driver.bgImage}
        alt=""
        aria-hidden="true"
        className="lb-hero-bg-photo"
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
      <div key={`${driver.id}-cut`} className="lb-hero-cutout-wrap">
        <img
          src={cutoutSrc || driver.image}
          alt={driver.name}
          className="lb-hero-cutout-img"
          draggable="false"
        />
      </div>
    </>
  );
}

export default function LegendsArchive({ activeId, onSelect, onBlindSolved }) {
  const sectionRef = useRef(null);
  const milestonesRef = useRef(null);
  const [viewMode, setViewMode] = useState(0);
  const [carouselStart, setCarouselStart] = useState(0);
  const [showMore, setShowMore] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hoveredHero, setHoveredHero] = useState(false);

  const activeIdx = Math.max(0, LEGEND_RECORDS.findIndex((d) => d.id === activeId));
  const driver = LEGEND_RECORDS[activeIdx] || LEGEND_RECORDS[0];

  useEffect(() => {
    setViewMode(0);
    setShowMore(false);
    setCarouselStart((prev) => {
      const inWindow = [0, 1, 2, 3].some(
        (offset) => (prev + offset) % LEGEND_RECORDS.length === activeIdx
      );
      return inWindow ? prev : activeIdx;
    });
  }, [activeIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [showMore]);

  // Silent background cycle timer (no visible badge) — pauses on hover or manual tab click
  useEffect(() => {
    if (!autoPlay || hoveredHero || showMore) return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = window.setInterval(() => {
      if (viewMode < VIEW_MODES.length - 1) {
        setViewMode((m) => m + 1);
      } else {
        setViewMode(0);
        const nextIdx = (activeIdx + 1) % LEGEND_RECORDS.length;
        onSelect(LEGEND_RECORDS[nextIdx].id);
      }
    }, AUTO_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [autoPlay, hoveredHero, showMore, viewMode, activeIdx, onSelect]);

  // Subtle ambient background parallax only — keeps the bento grid locked in place
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.lb-ambient-layer',
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const visibleDrivers = [0, 1, 2, 3].map(
    (offset) => LEGEND_RECORDS[(carouselStart + offset) % LEGEND_RECORDS.length]
  );

  const stepDriver = (dir) => {
    setViewMode(0);
    const nextIdx = (activeIdx + dir + LEGEND_RECORDS.length) % LEGEND_RECORDS.length;
    onSelect(LEGEND_RECORDS[nextIdx].id);
  };

  const handleViewMore = () => {
    setAutoPlay(false);
    setShowMore((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          milestonesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      return next;
    });
  };

  return (
    <section
      id="legends-archive"
      ref={sectionRef}
      className={`lb-section is-driver-${driver.id}`}
    >
      <div className="lb-ambient-layer" aria-hidden="true">
        {LEGEND_RECORDS.map((d) => (
          <img
            key={`lb-amb-${d.id}`}
            src={d.bgImage}
            alt=""
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
            className={`lb-ambient-img${d.id === driver.id ? ' is-active' : ''}`}
          />
        ))}
      </div>
      <div className="lb-ambient-scrim" aria-hidden="true" />

      <div className="lb-wrap">
        <div className="lb-header">
          <h2 className="lb-section-title">Driver history</h2>
          <p className="lb-section-sub">Career totals and WDC records (updated December 2026).</p>
        </div>

        <div className="lb-bento">
          <div className="lb-carousel-dock" role="tablist" aria-label="Choose driver">
            <button
              type="button"
              className="lb-arrow-btn is-prev"
              onClick={() => stepDriver(-1)}
              aria-label="Previous driver"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="lb-dock-track">
              {visibleDrivers.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={d.id === driver.id}
                  onClick={() => {
                    setViewMode(0);
                    onSelect(d.id);
                  }}
                  className={`lb-thumb-card${d.id === driver.id ? ' is-active' : ''}`}
                >
                  <img
                    src={d.image}
                    alt={d.name}
                    style={{ objectPosition: d.pos }}
                    className="lb-thumb-img"
                    loading="lazy"
                  />
                  <span className="lb-thumb-scrim" aria-hidden="true" />
                  <span className="lb-thumb-pill">{d.short}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="lb-arrow-btn is-next"
              onClick={() => stepDriver(1)}
              aria-label="Next driver"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="lb-left">
            <div key={`${driver.id}-${viewMode}`} className="lb-left-swap">
              <p className="lb-team-label">{driver.team}</p>
              <h3 className="lb-driver-title">{driver.name}</h3>
              <p className="lb-driver-sub">{driver.titles}, {driver.car}</p>

              {viewMode === 0 && <p className="lb-body-copy">{driver.desc}</p>}
              {viewMode === 1 && (
                <>
                  <blockquote className="lb-inline-quote">“{driver.quote}”</blockquote>
                  <p className="lb-body-copy">{driver.styleNote}</p>
                </>
              )}
              {viewMode === 2 && (
                <ul className="lb-mini-milestones">
                  {driver.milestones.slice(0, 3).map((m) => (
                    <li key={m.period}>
                      <span className="lb-mm-year">{m.period}</span>
                      <span className="lb-mm-text">{m.heading}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="lb-pill-row">
                {driver.stats.slice(0, 5).map((s) => (
                  <span key={s.label} className="lb-stat-pill">{`${s.value} ${s.label}`}</span>
                ))}
                <button
                  type="button"
                  className="lb-more-pill"
                  aria-expanded={showMore}
                  onClick={handleViewMore}
                >
                  {showMore ? 'Back to card' : 'View more'}
                </button>
              </div>
            </div>
          </div>

          <div
            className="lb-right"
            onMouseEnter={() => setHoveredHero(true)}
            onMouseLeave={() => setHoveredHero(false)}
          >
            <div className="lb-dock-notch" aria-hidden="true" />
            <div className="lb-hero-layer">
              <BentoHeroVisual driver={driver} viewMode={viewMode} />
            </div>
            <div className="lb-hero-scrim" aria-hidden="true" />

            <div className="lb-view-rail" role="tablist" aria-label="Driver view mode">
              {VIEW_MODES.map((m, idx) => (
                <button
                  key={m.code}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === idx}
                  aria-label={m.label}
                  onClick={() => {
                    setAutoPlay(false);
                    setViewMode(idx);
                  }}
                  className={`lb-rail-btn${viewMode === idx ? ' is-active' : ''}`}
                >
                  {m.code}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="lb-callout-pill is-top"
              onClick={() => {
                setAutoPlay(false);
                setViewMode(1);
              }}
            >
              <span className="lb-callout-dot" aria-hidden="true" />
              <span>{driver.trait}</span>
            </button>

            <button
              type="button"
              className="lb-callout-pill is-bottom"
              onClick={() => {
                setAutoPlay(false);
                setViewMode(2);
              }}
            >
              <span className="lb-callout-dot" aria-hidden="true" />
              <span>{driver.wdcClinch}</span>
            </button>
          </div>
        </div>

        {showMore && (
          <div ref={milestonesRef} className="lb-milestones">
            {driver.milestones.map((m, idx) => (
              <article key={m.period} className="lb-milestone-card" style={{ '--m-delay': `${idx * 45}ms` }}>
                <p className="lb-milestone-period">{m.period}</p>
                <h4 className="lb-milestone-title">{m.heading}</h4>
                <p className="lb-milestone-desc">{m.detail}</p>
              </article>
            ))}
          </div>
        )}

        <TelemetryCompare onBlindSolved={onBlindSolved} />
      </div>
    </section>
  );
}