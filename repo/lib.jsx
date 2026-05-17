// ============================================================
// Oracle Trader — shared library
// Formatters, hooks, live data store, charts, animated number
// ============================================================
const { useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect, createContext, useContext } = React;

// ------- Formatters -------
const fmtMoney = (n, dp = 2) => {
  if (n == null || isNaN(n)) return '—';
  const sign = n < 0 ? '-' : '';
  const v = Math.abs(n);
  return sign + '$' + v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
};
const fmtMoneySigned = (n, dp = 2) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmtMoney(Math.abs(n), dp).replace('-', '');
const fmtPct = (n, dp = 2) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(dp) + '%';
const fmtPctRaw = (n, dp = 2) => n.toFixed(dp) + '%';
const fmtCents = (p) => Math.round(p * 100) + '¢';
const fmtCompact = (n) => {
  if (n == null) return '—';
  const a = Math.abs(n);
  if (a >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (a >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toFixed(0);
};
const fmtTime = (d) => {
  const h = String(d.getHours()).padStart(2,'0');
  const m = String(d.getMinutes()).padStart(2,'0');
  const s = String(d.getSeconds()).padStart(2,'0');
  return h + ':' + m + ':' + s;
};
const fmtRelative = (d) => {
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 5) return 'just now';
  if (diff < 60) return diff + 's ago';
  if (diff < 3600) return Math.floor(diff/60) + 'm ago';
  return Math.floor(diff/3600) + 'h ago';
};

// ------- Pseudo random with seed -------
function mulberry32(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

// ------- Hooks -------
function useInterval(cb, delay) {
  const saved = useRef(cb);
  useEffect(() => { saved.current = cb; }, [cb]);
  useEffect(() => {
    if (delay == null) return;
    const id = setInterval(() => saved.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

function useClock(ms = 1000) {
  const [t, setT] = useState(() => new Date());
  useInterval(() => setT(new Date()), ms);
  return t;
}

// Smoothly tween a value over duration. Returns animated number.
function useTween(value, duration = 600) {
  const [v, setV] = useState(value);
  const fromRef = useRef(value);
  const startRef = useRef(0);
  const rafRef = useRef(0);
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    fromRef.current = v;
    startRef.current = performance.now();
    const from = v, to = value, dur = duration;
    const tick = () => {
      const e = (performance.now() - startRef.current) / dur;
      if (e >= 1) { setV(to); return; }
      // ease out cubic
      const k = 1 - Math.pow(1 - e, 3);
      setV(from + (to - from) * k);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line
  }, [value, duration]);
  return v;
}

// ------- AnimatedNumber component -------
function AnimatedNumber({ value, format = (v) => v.toFixed(2), className = '', flashOnChange = false, duration = 600 }) {
  const v = useTween(value, duration);
  const prevRef = useRef(value);
  const [flash, setFlash] = useState(null);
  useEffect(() => {
    if (!flashOnChange) return;
    if (value !== prevRef.current) {
      setFlash(value > prevRef.current ? 'tick-up' : 'tick-down');
      const id = setTimeout(() => setFlash(null), 900);
      prevRef.current = value;
      return () => clearTimeout(id);
    }
  }, [value, flashOnChange]);
  return <span className={(className || '') + ' ' + (flash || '')}>{format(v)}</span>;
}

// ------- Sparkline (SVG) -------
function Sparkline({ data, width = 96, height = 28, color = '#2563eb', fill = true, strokeWidth = 1.5 }) {
  if (!data || data.length < 2) return <svg width={width} height={height}/>;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);
  const pts = data.map((d, i) => [i * stepX, height - ((d - min) / range) * (height - 4) - 2]);
  const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ');
  const fillD = d + ` L ${width.toFixed(2)} ${height} L 0 ${height} Z`;
  const gid = 'sg-' + Math.random().toString(36).slice(2, 8);
  return (
    <svg width={width} height={height} style={{ display: 'block' }} viewBox={`0 0 ${width} ${height}`}>
      {fill && (
        <>
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.25"/>
              <stop offset="100%" stopColor={color} stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d={fillD} fill={`url(#${gid})`}/>
        </>
      )}
      <path d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ------- AreaChart (bigger version with axes for P&L) -------
function AreaChart({ data, width = 800, height = 240, color = '#16a34a', showAxis = true }) {
  if (!data || data.length < 2) return <svg width={width} height={height}/>;
  const padL = 50, padR = 16, padT = 16, padB = 28;
  const W = width - padL - padR, H = height - padT - padB;
  const min = Math.min(...data.map(d => d.v)), max = Math.max(...data.map(d => d.v));
  const range = max - min || 1;
  const stepX = W / (data.length - 1);
  const pts = data.map((d, i) => [padL + i * stepX, padT + H - ((d.v - min) / range) * H]);
  const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ');
  const fill = path + ` L ${pts[pts.length-1][0].toFixed(2)} ${padT + H} L ${pts[0][0].toFixed(2)} ${padT + H} Z`;
  const gid = 'ag-' + Math.random().toString(36).slice(2, 8);

  // y ticks
  const ticks = 5;
  const yTicks = Array.from({ length: ticks }, (_, i) => {
    const v = min + (range * i / (ticks - 1));
    const y = padT + H - (i / (ticks - 1)) * H;
    return { v, y };
  });
  // x ticks (first, middle, last)
  const xTicks = [0, Math.floor(data.length/2), data.length-1].map(i => ({
    label: data[i].label, x: padL + i * stepX
  }));

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      {showAxis && yTicks.map((t, i) => (
        <g key={i}>
          <line x1={padL} x2={width - padR} y1={t.y} y2={t.y} stroke="#eef0f3" strokeDasharray={i === 0 ? '0' : '2 4'}/>
          <text x={padL - 8} y={t.y + 4} fontSize="10" textAnchor="end" fill="#a4a6ad" fontFamily="Geist Mono">
            {fmtCompact(t.v)}
          </text>
        </g>
      ))}
      {showAxis && xTicks.map((t, i) => (
        <text key={i} x={t.x} y={height - 8} fontSize="10" textAnchor="middle" fill="#a4a6ad" fontFamily="Geist Mono">{t.label}</text>
      ))}
      <path d={fill} fill={`url(#${gid})`}/>
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {/* End-of-line indicator */}
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="4" fill={color}/>
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="8" fill={color} opacity="0.2">
        <animate attributeName="r" from="4" to="14" dur="1.8s" repeatCount="indefinite"/>
        <animate attributeName="opacity" from="0.35" to="0" dur="1.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  );
}

// ------- Bar Chart -------
function BarChart({ data, width = 480, height = 220, color = '#0284c7' }) {
  const padL = 40, padR = 16, padT = 16, padB = 36;
  const W = width - padL - padR, H = height - padT - padB;
  const max = Math.max(...data.map(d => d.v));
  const barW = W / data.length - 8;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      {[0, .25, .5, .75, 1].map((p, i) => (
        <line key={i} x1={padL} x2={width - padR} y1={padT + H * (1 - p)} y2={padT + H * (1 - p)} stroke="#eef0f3" strokeDasharray={p === 0 ? '0' : '2 4'}/>
      ))}
      {data.map((d, i) => {
        const x = padL + i * (W / data.length) + 4;
        const h = (d.v / max) * H;
        const y = padT + H - h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={h} fill={color} opacity={d.highlight ? 1 : 0.7} rx="3">
              <animate attributeName="height" from="0" to={h} dur="0.6s" fill="freeze"/>
              <animate attributeName="y" from={padT + H} to={y} dur="0.6s" fill="freeze"/>
            </rect>
            <text x={x + barW/2} y={height - 18} fontSize="10" textAnchor="middle" fill="#767882" fontFamily="Geist">{d.label}</text>
            <text x={x + barW/2} y={y - 6} fontSize="10" textAnchor="middle" fill="#3c3f47" fontFamily="Geist Mono">{d.v}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ------- Doughnut Chart -------
function Doughnut({ data, size = 220, thickness = 28 }) {
  const total = data.reduce((s, d) => s + d.v, 0);
  const r = size / 2 - 4;
  const innerR = r - thickness;
  const cx = size / 2, cy = size / 2;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {data.map((d, i) => {
        const a0 = (acc / total) * Math.PI * 2 - Math.PI / 2;
        acc += d.v;
        const a1 = (acc / total) * Math.PI * 2 - Math.PI / 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
        const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        const x2 = cx + innerR * Math.cos(a1), y2 = cy + innerR * Math.sin(a1);
        const x3 = cx + innerR * Math.cos(a0), y3 = cy + innerR * Math.sin(a0);
        const path = `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${innerR} ${innerR} 0 ${large} 0 ${x3} ${y3} Z`;
        return <path key={i} d={path} fill={d.color} opacity="0.92"/>;
      })}
    </svg>
  );
}

// ------- Live Data Store -------
// A single global store that ticks bankroll/positions/prices/etc.
// All tabs subscribe via useStore().

const StoreContext = createContext(null);
function useStore() { return useContext(StoreContext); }

function createInitialStore() {
  const rnd = mulberry32(2026);
  // Initial equity curve
  const curve = [];
  let v = 48000;
  for (let i = 0; i < 90; i++) {
    v += (rnd() - 0.45) * 600;
    curve.push({ label: 'D' + (i + 1), v: Math.round(v) });
  }
  // Recent equity curve fills to current
  const currentBankroll = curve[curve.length - 1].v + 2400;
  curve.push({ label: 'now', v: currentBankroll });

  const positions = [
    { id:'KX-ELEC-2024-DEM',   venue:'Kalshi',    title:'Democrat wins 2024 presidential election', side:'YES', price:0.42, size:1200, entry:0.39, pnl:36 },
    { id:'PM-FED-RATE-CUT',    venue:'Polymarket',title:'Fed cuts rates in June meeting',            side:'NO',  price:0.61, size:850,  entry:0.65, pnl:34 },
    { id:'KX-NBA-LAL-GSW',     venue:'Kalshi',    title:'Lakers beat Warriors tonight',              side:'YES', price:0.53, size:600,  entry:0.48, pnl:30 },
    { id:'PM-BTC-100K-EOY',    venue:'Polymarket',title:'BTC closes above $100K by year-end',        side:'YES', price:0.68, size:2200, entry:0.71, pnl:-66 },
    { id:'KX-INFL-FEB-3.2',    venue:'Kalshi',    title:'CPI prints above 3.2% in February',         side:'NO',  price:0.74, size:900,  entry:0.69, pnl:45 },
    { id:'PM-OSCAR-BEST-PIC',  venue:'Polymarket',title:'Oppenheimer wins Best Picture',             side:'YES', price:0.88, size:430,  entry:0.82, pnl:26 },
    { id:'KX-HURR-CAT3-AUG',   venue:'Kalshi',    title:'At least one Cat 3+ hurricane in August',   side:'YES', price:0.31, size:1100, entry:0.28, pnl:33 },
    { id:'PM-SCOTUS-CHEVRON',  venue:'Polymarket',title:'SCOTUS overturns Chevron doctrine',         side:'YES', price:0.92, size:780,  entry:0.84, pnl:62 },
  ];

  const signals = [
    { id:'KX-SUPRBOWL-KC',     venue:'Kalshi',     title:'Chiefs win Super Bowl LIX',           side:'YES', price:0.34, edge:7.2,  score:0.86 },
    { id:'KX-RECESSION-2026',  venue:'Kalshi',     title:'US enters recession in 2026',         side:'NO',  price:0.71, edge:5.9,  score:0.79 },
    { id:'KX-CPI-MAR-COOL',    venue:'Kalshi',     title:'March CPI below 3.0%',                side:'YES', price:0.55, edge:4.8,  score:0.74 },
    { id:'KX-ELON-X-USERS',    venue:'Kalshi',     title:'X reaches 700M monthly users',        side:'NO',  price:0.62, edge:4.1,  score:0.69 },
    { id:'KX-NVDA-3T-MCAP',    venue:'Kalshi',     title:'NVDA market cap > $3T by Q2',         side:'YES', price:0.48, edge:3.6,  score:0.66 },
    { id:'PM-TRUMP-VP-PICK',   venue:'Polymarket', title:'Trump picks Vance for VP',            side:'YES', price:0.59, edge:6.4,  score:0.81 },
    { id:'PM-AAPL-VISIONPRO',  venue:'Polymarket', title:'Apple sells > 500k Vision Pro Q1',    side:'NO',  price:0.66, edge:5.3,  score:0.75 },
    { id:'PM-CLIMATE-1.5C',    venue:'Polymarket', title:'2026 breaches 1.5°C anomaly',         side:'YES', price:0.41, edge:4.7,  score:0.72 },
    { id:'PM-OPENAI-IPO-2027', venue:'Polymarket', title:'OpenAI announces IPO by 2027',        side:'NO',  price:0.78, edge:4.0,  score:0.68 },
    { id:'PM-WORLDCUP-BRA',    venue:'Polymarket', title:'Brazil wins 2026 World Cup',          side:'YES', price:0.22, edge:3.4,  score:0.63 },
  ];

  const tradeHistory = [];
  for (let i = 0; i < 36; i++) {
    const minutes = i * 14 + Math.floor(rnd() * 9);
    const t = new Date(Date.now() - minutes * 60 * 1000);
    const pnl = (rnd() - 0.42) * 220;
    tradeHistory.push({
      time: t,
      market: positions[i % positions.length].title.slice(0, 30) + '…',
      side: rnd() > 0.5 ? 'YES' : 'NO',
      price: Math.round(0.30 + rnd() * 0.6, 2) || (0.30 + rnd() * 0.6),
      size: Math.round((100 + rnd() * 1500) / 10) * 10,
      pnl: Number(pnl.toFixed(2)),
      status: pnl >= 0 ? 'FILLED' : (rnd() > 0.9 ? 'PARTIAL' : 'FILLED'),
    });
  }

  const arbOps = [
    { id:'ARB-ELEC-DEM',   market:'Democrat wins 2024',         a:{v:'Kalshi',     p:0.42}, b:{v:'Polymarket', p:0.46}, spread:4.0, est: 92 },
    { id:'ARB-FED-CUT',    market:'Fed cuts in June',           a:{v:'Polymarket', p:0.61}, b:{v:'Kalshi',     p:0.57}, spread:4.0, est: 88 },
    { id:'ARB-BTC-100K',   market:'BTC > $100K EOY',            a:{v:'Polymarket', p:0.68}, b:{v:'Kalshi',     p:0.66}, spread:2.0, est: 46 },
    { id:'ARB-SUPRBWL',    market:'Chiefs win Super Bowl',      a:{v:'Kalshi',     p:0.34}, b:{v:'Polymarket', p:0.37}, spread:3.0, est: 64 },
    { id:'ARB-CPI-MAR',    market:'CPI < 3.0% March',           a:{v:'Kalshi',     p:0.55}, b:{v:'Polymarket', p:0.58}, spread:3.0, est: 51 },
    { id:'ARB-SCOTUS',     market:'SCOTUS overturns Chevron',   a:{v:'Polymarket', p:0.92}, b:{v:'Kalshi',     p:0.89}, spread:3.0, est: 39 },
  ];

  const alerts = [
    { id:1, sev:'error',   msg:'Position KX-INFL-FEB-3.2 size exceeds Kelly cap by 12%', t: new Date(Date.now() - 1*60*1000) },
    { id:2, sev:'warning', msg:'Polymarket API latency spiked to 842ms', t: new Date(Date.now() - 3*60*1000) },
    { id:3, sev:'info',    msg:'New signal: PM-TRUMP-VP-PICK at edge 6.4%', t: new Date(Date.now() - 5*60*1000) },
    { id:4, sev:'warning', msg:'Drawdown approaching 5% threshold (-4.7%)', t: new Date(Date.now() - 14*60*1000) },
    { id:5, sev:'info',    msg:'TRADER daemon executed 6 orders in batch #4471', t: new Date(Date.now() - 22*60*1000) },
    { id:6, sev:'error',   msg:'Order rejected: insufficient venue balance (Kalshi)', t: new Date(Date.now() - 41*60*1000) },
    { id:7, sev:'info',    msg:'ORACLE refit complete — 4 markets re-priced', t: new Date(Date.now() - 58*60*1000) },
    { id:8, sev:'warning', msg:'Arbitrage closed (ARB-ELEC-DEM) — spread compressed to 0.4%', t: new Date(Date.now() - 72*60*1000) },
  ];

  const weather = [
    { city:'Kansas City', temp: 38, cond:'Snow flurries',   hum: 84, rel: 0.91 },
    { city:'Buffalo',     temp: 22, cond:'Heavy snow',      hum: 92, rel: 0.88 },
    { city:'Green Bay',   temp: 12, cond:'Clear & frigid',  hum: 65, rel: 0.86 },
    { city:'Denver',      temp: 48, cond:'Partly cloudy',   hum: 41, rel: 0.62 },
    { city:'Miami',       temp: 79, cond:'Thunderstorms',   hum: 88, rel: 0.71 },
    { city:'New York',    temp: 41, cond:'Light rain',      hum: 73, rel: 0.58 },
    { city:'Los Angeles', temp: 67, cond:'Clear',           hum: 49, rel: 0.34 },
    { city:'Seattle',     temp: 44, cond:'Drizzle',         hum: 86, rel: 0.41 },
  ];

  const crypto = [
    { sym:'BTC', name:'Bitcoin',  price: 104287.42, ch: 2.41, color: '#f7931a' },
    { sym:'ETH', name:'Ethereum', price:   4128.66, ch: 1.87, color: '#6481e7' },
    { sym:'SOL', name:'Solana',   price:    218.94, ch: -0.92, color: '#9945ff' },
    { sym:'XRP', name:'Ripple',   price:      2.94, ch: 4.18, color: '#23292f' },
    { sym:'AVAX',name:'Avalanche',price:     46.12, ch: -1.31, color: '#e84142' },
    { sym:'DOGE',name:'Dogecoin', price:     0.426, ch: 0.62, color: '#c2a633' },
    { sym:'LINK',name:'Chainlink',price:     27.41, ch: 3.05, color: '#375bd2' },
    { sym:'TON', name:'Toncoin',  price:      6.81, ch: -2.14, color: '#0098ea' },
  ].map(c => ({ ...c, spark: Array.from({ length: 40 }, () => c.price * (0.94 + Math.random() * 0.12)) }));

  const ghost = [
    { event:'NFL: Chiefs @ Bills (SNF)',          fire:true,  score:0.84, edge:6.1, side:'YES' },
    { event:'NBA: Lakers @ Celtics',              fire:true,  score:0.78, edge:4.7, side:'NO'  },
    { event:'MLB: Yankees @ Red Sox',             fire:false, score:0.52, edge:1.8, side:'YES' },
    { event:'EPL: Arsenal v Liverpool',           fire:true,  score:0.81, edge:5.6, side:'YES' },
    { event:'NHL: Avalanche @ Maple Leafs',       fire:false, score:0.48, edge:0.9, side:'NO'  },
    { event:'NFL: 49ers @ Cowboys',               fire:true,  score:0.73, edge:4.0, side:'YES' },
    { event:'NCAA: Duke v UNC',                   fire:false, score:0.41, edge:0.4, side:'NO'  },
    { event:'UFC: Volkanovski vs Topuria',        fire:true,  score:0.69, edge:3.6, side:'YES' },
    { event:'Tennis: Alcaraz vs Sinner (final)',  fire:false, score:0.55, edge:1.1, side:'NO'  },
    { event:'F1: Verstappen wins Monaco',         fire:true,  score:0.86, edge:7.0, side:'YES' },
  ];

  const logsSeed = [
    { lvl:'info',  text:'oracle.daemon: refit complete — 14 markets repriced (3.2s)' },
    { lvl:'info',  text:'trader.daemon: batch #4472 dispatched (6 orders)'           },
    { lvl:'debug', text:'venues.kalshi: connection healthy — 41ms p99'               },
    { lvl:'warning', text:'venues.polymarket: latency 842ms exceeds threshold (500ms)' },
    { lvl:'info',  text:'kelly.optimizer: position sizes recalculated for 8 markets' },
    { lvl:'debug', text:'risk.engine: VaR (95%, 1d) = $1,840 (well within limit)'    },
    { lvl:'error', text:'order #82441 rejected — insufficient venue balance (Kalshi)' },
    { lvl:'info',  text:'signals.scanner: 32 candidates evaluated, 4 above threshold'  },
    { lvl:'debug', text:'metrics.export: pushed 1,492 samples to Prometheus'         },
    { lvl:'info',  text:'analytics.refresh: 24h aggregate complete'                  },
  ];

  // Order book seed
  const obkBids = [];
  const obkAsks = [];
  let bp = 0.42;
  for (let i = 0; i < 9; i++) { obkBids.push({ price: bp, size: 200 + rnd() * 1800 }); bp -= 0.01; }
  let ap = 0.43;
  for (let i = 0; i < 9; i++) { obkAsks.push({ price: ap, size: 200 + rnd() * 1800 }); ap += 0.01; }

  return {
    bankroll: currentBankroll,
    bankrollStart: currentBankroll - 2400,
    pnlToday: 2400,
    pnlAll: currentBankroll - 48000,
    openPnL: positions.reduce((s, p) => s + p.pnl, 0),
    openPositions: positions,
    winRate: 0.624,
    sharpe: 2.18,
    drawdown: -0.047,
    exposure: 12480,
    equityCurve: curve,
    signals,
    tradeHistory,
    arbOps,
    alerts,
    weather,
    crypto,
    ghost,
    logsSeed,
    orderBook: { bids: obkBids, asks: obkAsks, marketId: 'KX-ELEC-2024-DEM', venue: 'Kalshi' },
    daemons: {
      oracle:   { status:'up', uptime: 84211, version: '2.14.3' },
      trader:   { status:'up', uptime: 84211, version: '2.14.3' },
    },
  };
}

function StoreProvider({ children, tickMs = 1100 }) {
  const [store, setStore] = useState(() => createInitialStore());
  const tickRef = useRef(0);

  // Master tick — small numerical drift for "alive" feeling
  useInterval(() => {
    tickRef.current += 1;
    setStore(prev => {
      const drift = (Math.random() - 0.48) * 18;
      const newBankroll = prev.bankroll + drift;
      const positions = prev.openPositions.map((p, i) => {
        const dp = (Math.random() - 0.5) * 0.008;
        const newPrice = Math.min(0.99, Math.max(0.01, p.price + dp));
        const pnl = (newPrice - p.entry) * p.size * (p.side === 'YES' ? 1 : -1);
        return { ...p, price: Number(newPrice.toFixed(3)), pnl: Number(pnl.toFixed(2)) };
      });
      const openPnL = positions.reduce((s, p) => s + p.pnl, 0);
      const signals = prev.signals.map(s => ({ ...s, price: Math.min(0.99, Math.max(0.01, s.price + (Math.random() - 0.5) * 0.006)) }));
      const crypto = prev.crypto.map(c => {
        const dp = c.price * (Math.random() - 0.5) * 0.003;
        const newPrice = c.price + dp;
        const newSpark = [...c.spark.slice(1), newPrice];
        return { ...c, price: newPrice, spark: newSpark, ch: c.ch + (Math.random() - 0.5) * 0.05 };
      });
      const equityCurve = [...prev.equityCurve.slice(1), { label: 'now', v: newBankroll }];
      // Tick logs occasionally
      let alerts = prev.alerts;
      if (tickRef.current % 12 === 0) {
        const newAlert = {
          id: Date.now(),
          sev: ['info','info','warning','info','error'][Math.floor(Math.random() * 5)],
          msg: [
            'Signal refreshed for ' + prev.signals[Math.floor(Math.random() * prev.signals.length)].id,
            'Position price update on ' + positions[Math.floor(Math.random() * positions.length)].id,
            'API latency normalized (Polymarket)',
            'Kelly cap recomputed — 3 positions resized',
            'ORACLE refit window opened',
          ][Math.floor(Math.random() * 5)],
          t: new Date(),
        };
        alerts = [newAlert, ...prev.alerts].slice(0, 30);
      }
      // Order book micro-shuffle
      const ob = prev.orderBook;
      const orderBook = {
        ...ob,
        bids: ob.bids.map(b => ({ ...b, size: Math.max(50, b.size + (Math.random() - 0.5) * 80) })),
        asks: ob.asks.map(a => ({ ...a, size: Math.max(50, a.size + (Math.random() - 0.5) * 80) })),
      };

      return {
        ...prev,
        bankroll: newBankroll,
        pnlToday: newBankroll - prev.bankrollStart,
        pnlAll: newBankroll - 48000,
        openPositions: positions,
        openPnL,
        signals,
        crypto,
        equityCurve,
        alerts,
        orderBook,
        daemons: {
          oracle: { ...prev.daemons.oracle, uptime: prev.daemons.oracle.uptime + 1 },
          trader: { ...prev.daemons.trader, uptime: prev.daemons.trader.uptime + 1 },
        },
      };
    });
  }, tickMs);

  // Toast system
  const [toasts, setToasts] = useState([]);
  const pushToast = useCallback((t) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, ...t }]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 3200);
  }, []);

  return (
    <StoreContext.Provider value={{ store, setStore, pushToast }}>
      {children}
      <div style={{ position:'fixed', bottom: 20, right: 20, display:'flex', flexDirection:'column', gap:8, zIndex: 100 }}>
        {toasts.map(t => (
          <div key={t.id} className="toast">
            <span style={{ display:'inline-flex', width: 6, height: 6, borderRadius: 99, background: t.color || '#10b981' }}/>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

// ------- Tab definitions -------
const TABS = [
  { key:'trade',     label:'Trade',      icon:'⚡', color:'var(--blue)',   colorHex:'#2563eb', kbd:'1' },
  { key:'weather',   label:'Weather',    icon:'☁',  color:'var(--cyan)',   colorHex:'#0891b2', kbd:'2' },
  { key:'crypto',    label:'Crypto',     icon:'◈',  color:'var(--purple)', colorHex:'#7c3aed', kbd:'3' },
  { key:'signals',   label:'Signals',    icon:'📡', color:'var(--emerald)',colorHex:'#059669', kbd:'4' },
  { key:'pnl',       label:'P&L',        icon:'📈', color:'var(--green)',  colorHex:'#16a34a', kbd:'5' },
  { key:'arb',       label:'Arb',        icon:'⇌',  color:'var(--amber)',  colorHex:'#d97706', kbd:'6' },
  { key:'orderbook', label:'Order Book', icon:'📖', color:'var(--orange)', colorHex:'#ea580c', kbd:'7' },
  { key:'risk',      label:'Risk',       icon:'⚠',  color:'var(--red)',    colorHex:'#dc2626', kbd:'8' },
  { key:'analytics', label:'Analytics',  icon:'◔',  color:'var(--sky)',    colorHex:'#0284c7', kbd:'9' },
  { key:'alerts',    label:'Alerts',     icon:'!',  color:'var(--violet)', colorHex:'#7c3aed', kbd:'0' },
  { key:'sports',    label:'Sports',     icon:'👻', color:'var(--gray)',   colorHex:'#52525b', kbd:'-' },
  { key:'system',    label:'System',     icon:'⚙',  color:'var(--slate)',  colorHex:'#334155', kbd:'=' },
];

// ------- StatCard -------
function StatCard({ label, value, sub, accent = '#2563eb', icon, flashOnChange = true, format, animatedValue }) {
  return (
    <div className="card card-hover" style={{ padding: 16, position: 'relative', overflow: 'hidden' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ color: 'var(--ink-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 500 }}>{label}</span>
        {icon && <span style={{ color: accent, fontSize: 14, opacity: .8 }}>{icon}</span>}
      </div>
      <div className="stat-num" style={{ fontSize: 26, marginTop: 6, color: 'var(--ink)' }}>
        {animatedValue != null
          ? <AnimatedNumber value={animatedValue} format={format} flashOnChange={flashOnChange}/>
          : value}
      </div>
      {sub && <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>}
      <div style={{ position:'absolute', right: -20, top: -20, width: 100, height: 100, borderRadius: '50%', background: accent, opacity: .04, pointerEvents:'none' }}/>
    </div>
  );
}

// Tiny inline tag
function Tag({ children, color = '#0a0a0c', bg }) {
  return (
    <span className="tag" style={{ color, background: bg || (color + '14') }}>
      {children}
    </span>
  );
}

// Make everything global so other Babel scripts see it
Object.assign(window, {
  // formatters
  fmtMoney, fmtMoneySigned, fmtPct, fmtPctRaw, fmtCents, fmtCompact, fmtTime, fmtRelative,
  // utils
  mulberry32,
  // hooks
  useInterval, useClock, useTween,
  // store
  StoreProvider, useStore,
  // components
  AnimatedNumber, Sparkline, AreaChart, BarChart, Doughnut, StatCard, Tag,
  // data
  TABS,
});
