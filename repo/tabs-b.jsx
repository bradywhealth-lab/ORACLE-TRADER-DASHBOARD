// ============================================================
// Tab content: Risk, Arb, Analytics, Alerts, Weather, Crypto
// ============================================================

// ============================================================
// RISK
// ============================================================
function TabRisk() {
  const { store } = useStore();
  // compute Kelly % per position (mocked)
  const positions = store.openPositions.map(p => {
    const kelly = (Math.abs(p.price - p.entry) / p.price) * 50; // mocked
    const exposure = p.size * p.price;
    return { ...p, kelly: Number(kelly.toFixed(2)), exposure };
  });
  const totalExposure = positions.reduce((s, p) => s + p.exposure, 0);
  const maxDrawdown = store.drawdown;
  const sharpe = store.sharpe;

  return (
    <Page title="Risk" subtitle="Exposure · drawdown · Kelly sizing" accent="#dc2626" icon="⚠">
      <StatGrid cols={3}>
        <StatCard label="Total Exposure" animatedValue={totalExposure} format={v => fmtMoney(v, 0)} sub={`${((totalExposure / store.bankroll)*100).toFixed(1)}% of bankroll`} accent="#dc2626" icon="◆"/>
        <StatCard label="Max Drawdown" value={fmtPct(maxDrawdown * 100, 2)} sub="trailing 30 days" accent="#dc2626" icon="↓"/>
        <StatCard label="Sharpe Ratio" value={sharpe.toFixed(2)} sub="annualized · 90d window" accent="#dc2626" icon="◑"/>
      </StatGrid>

      {/* Risk gauge */}
      <div style={{ display:'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Drawdown gauge</div>
          <div style={{ fontSize: 11, color:'var(--ink-3)', marginBottom: 18 }}>Current vs limit (-10%)</div>
          <DrawdownGauge value={Math.abs(maxDrawdown)} limit={0.10}/>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Risk decomposition</span>
            <span style={{ fontSize: 11, color:'var(--ink-3)' }}>by position</span>
          </div>
          <div style={{ marginTop: 14 }}>
            {positions.slice(0, 6).map((p, i) => {
              const pct = (p.exposure / totalExposure) * 100;
              return (
                <div key={i} style={{ marginBottom: 12 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color:'var(--ink-2)' }}><span className="mono" style={{ color:'var(--ink-4)' }}>{p.id}</span> · {p.title.slice(0, 38)}…</span>
                    <span className="mono" style={{ color:'var(--ink-2)' }}>{fmtMoney(p.exposure, 0)} · {pct.toFixed(1)}%</span>
                  </div>
                  <div style={{ height: 6, background:'#f4f5f7', borderRadius: 4, overflow:'hidden' }}>
                    <div style={{ width: pct + '%', height:'100%', background: 'linear-gradient(90deg, #fca5a5, #dc2626)', borderRadius: 4, transition:'width .5s ease' }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Positions table */}
      <div className="card" style={{ padding: 0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--line)' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Position risk</span>
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background:'#fafbfc', color:'var(--ink-3)', fontSize: 11, textTransform:'uppercase', letterSpacing:'.06em' }}>
              {['Market','Venue','Side','Entry','Price','Size','Exposure','Kelly %','VaR'].map((h, i) => (
                <th key={h} style={{ padding:'10px 16px', fontWeight: 500, textAlign: i >= 3 ? 'right' : 'left', borderBottom:'1px solid var(--line)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {positions.map(p => {
              const variance = p.price * (1 - p.price);
              const varVal = 1.645 * Math.sqrt(variance) * p.size * 0.1;
              return (
                <tr key={p.id} className="row-line hover-row">
                  <td style={{ padding:'10px 16px' }}>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{p.title.slice(0, 36)}…</div>
                    <div className="mono" style={{ fontSize: 10, color:'var(--ink-4)' }}>{p.id}</div>
                  </td>
                  <td style={{ padding:'10px 16px' }}><Tag color={p.venue === 'Kalshi' ? '#2563eb' : '#7c3aed'}>{p.venue}</Tag></td>
                  <td style={{ padding:'10px 16px' }}><Tag color={p.side === 'YES' ? '#16a34a' : '#dc2626'}>{p.side}</Tag></td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right' }}>{Math.round(p.entry * 100)}¢</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right' }}>{Math.round(p.price * 100)}¢</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right' }}>${p.size.toLocaleString()}</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right', fontWeight: 500 }}>{fmtMoney(p.exposure, 0)}</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right', color: p.kelly > 5 ? 'var(--neg)' : 'var(--ink-2)' }}>{p.kelly.toFixed(1)}%</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right', color:'var(--ink-3)' }}>{fmtMoney(varVal, 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Page>
  );
}

function DrawdownGauge({ value, limit }) {
  const pct = Math.min(1, value / limit);
  const r = 70, c = 2 * Math.PI * r;
  const dash = c * pct * 0.75; // 270deg arc
  const dashFull = c * 0.75;
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap: 8 }}>
      <svg width="200" height="140" viewBox="0 0 200 140">
        <defs>
          <linearGradient id="ddg" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#16a34a"/>
            <stop offset="50%" stopColor="#d97706"/>
            <stop offset="100%" stopColor="#dc2626"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r={r} fill="none" stroke="#eef0f3" strokeWidth="14" strokeDasharray={`${dashFull} ${c}`} strokeLinecap="round" transform="rotate(135 100 100)"/>
        <circle cx="100" cy="100" r={r} fill="none" stroke="url(#ddg)" strokeWidth="14" strokeDasharray={`${dash} ${c}`} strokeLinecap="round" transform="rotate(135 100 100)">
          <animate attributeName="stroke-dasharray" from={`0 ${c}`} to={`${dash} ${c}`} dur="0.8s" fill="freeze"/>
        </circle>
        <text x="100" y="98" textAnchor="middle" fontSize="28" fill="#0a0a0c" fontFamily="Geist Mono" fontWeight="600">{(value*100).toFixed(1)}%</text>
        <text x="100" y="118" textAnchor="middle" fontSize="11" fill="#767882" fontFamily="Geist">of {(limit*100).toFixed(0)}% limit</text>
      </svg>
      <div style={{ display:'flex', gap: 16, fontSize: 11, color:'var(--ink-3)' }}>
        <span><span style={{ color:'#16a34a' }}>●</span> safe</span>
        <span><span style={{ color:'#d97706' }}>●</span> warning</span>
        <span><span style={{ color:'#dc2626' }}>●</span> critical</span>
      </div>
    </div>
  );
}

// ============================================================
// ARB
// ============================================================
function TabArb() {
  const { store, pushToast } = useStore();
  const ops = store.arbOps;
  const totalProfit = ops.reduce((s, o) => s + o.est, 0);
  const bestSpread = Math.max(...ops.map(o => o.spread));

  return (
    <Page title="Arbitrage Scanner" subtitle="Cross-venue mispricings · live" accent="#d97706" icon="⇌"
      right={<Tag color="#d97706" bg="#fef3c7">{ops.length} active opportunities</Tag>}
    >
      <StatGrid cols={3}>
        <StatCard label="Opportunities" value={ops.length} sub="across 3 venues" accent="#d97706" icon="⇌"/>
        <StatCard label="Est. Profit" value={fmtMoney(totalProfit, 0)} sub="if all executed at size $1k" accent="#16a34a" icon="↗"/>
        <StatCard label="Best Spread" value={bestSpread.toFixed(1) + '¢'} sub="DEM·2024 election" accent="#d97706" icon="◆"/>
      </StatGrid>

      <div style={{ display:'flex', flexDirection:'column', gap: 12 }}>
        {ops.map(o => (
          <div key={o.id} className="card card-hover" style={{ padding: 18, position:'relative', overflow:'hidden' }}>
            <div className="tab-accent" style={{ background:'var(--amber)' }}/>
            <div style={{ display:'grid', gridTemplateColumns:'1.4fr auto auto auto auto auto', gap: 24, alignItems:'center' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{o.market}</div>
                <div className="mono" style={{ fontSize: 11, color:'var(--ink-4)', marginTop: 2 }}>{o.id}</div>
              </div>
              <VenueLeg venue={o.a.v} price={o.a.p} side="BUY" color="#16a34a"/>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', color:'var(--ink-4)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 7h14m-4-4 4 4-4 4M21 17H7m4 4-4-4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <VenueLeg venue={o.b.v} price={o.b.p} side="SELL" color="#dc2626"/>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontSize: 10, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.06em' }}>Spread</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 500, color:'var(--amber)' }}>+{o.spread.toFixed(1)}¢</div>
                <div className="mono" style={{ fontSize: 11, color:'#16a34a' }}>~{fmtMoney(o.est, 0)} est.</div>
              </div>
              <button onClick={() => pushToast({ msg: 'Executing arbitrage ' + o.id + ' — legs dispatched.' })} className="btn" style={{ background:'var(--amber)', color:'white', borderColor:'var(--amber)' }}>
                Execute
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

function VenueLeg({ venue, price, side, color }) {
  return (
    <div style={{ textAlign:'center', minWidth: 120 }}>
      <div style={{ fontSize: 10, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.06em' }}>{side} · {venue}</div>
      <div className="mono" style={{ fontSize: 22, fontWeight: 500, color, marginTop: 2 }}>{Math.round(price * 100)}¢</div>
    </div>
  );
}

// ============================================================
// ANALYTICS
// ============================================================
function TabAnalytics() {
  const { store } = useStore();
  const bars = [
    { label:'Polit', v: 38, highlight: true },
    { label:'Sport', v: 24 },
    { label:'Macro', v: 31 },
    { label:'Crypto',v: 19 },
    { label:'Cult',  v: 14 },
    { label:'Wthr',  v: 11 },
    { label:'Tech',  v: 22 },
  ];
  const doughnut = [
    { label:'Kalshi',     v: 58, color:'#2563eb' },
    { label:'Polymarket', v: 32, color:'#7c3aed' },
    { label:'PredictIt',  v: 10, color:'#52525b' },
  ];

  return (
    <Page title="Analytics" subtitle="Performance attribution · venue mix" accent="#0284c7" icon="◔">
      <StatGrid>
        <StatCard label="Total Signals" value="1,284" sub="last 90 days" accent="#0284c7" icon="∑"/>
        <StatCard label="Hit Rate" value="62.4%" sub="of executed signals" accent="#0284c7" icon="◑"/>
        <StatCard label="Avg Edge" value="+4.2%" sub="weighted by size" accent="#0284c7" icon="↗"/>
        <StatCard label="Best Category" value="Politics" sub="+$8,210 PnL · 28% of book" accent="#0284c7" icon="★"/>
      </StatGrid>

      <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Signal performance by category</div>
              <div style={{ fontSize: 11, color:'var(--ink-3)' }}>P&L contribution · last 90d</div>
            </div>
            <span className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>$k</span>
          </div>
          <BarChart data={bars} color="#0284c7" height={240}/>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Venue split</div>
              <div style={{ fontSize: 11, color:'var(--ink-3)' }}>volume · last 30d</div>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap: 24, justifyContent:'center' }}>
            <div style={{ position:'relative' }}>
              <Doughnut data={doughnut} size={200} thickness={26}/>
              <div style={{ position:'absolute', inset: 0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                <span className="mono" style={{ fontSize: 22, fontWeight: 500 }}>100%</span>
                <span style={{ fontSize: 11, color:'var(--ink-3)' }}>$118k vol.</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16, display:'flex', flexDirection:'column', gap: 6 }}>
            {doughnut.map(d => (
              <div key={d.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', fontSize: 12 }}>
                <span style={{ display:'inline-flex', alignItems:'center', gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: d.color }}/>{d.label}</span>
                <span className="mono" style={{ color:'var(--ink-2)' }}>{d.v}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Equity curve · cumulative</div>
            <div style={{ fontSize: 11, color:'var(--ink-3)' }}>90 days</div>
          </div>
        </div>
        <AreaChart data={store.equityCurve} color="#0284c7" height={200}/>
      </div>
    </Page>
  );
}

// ============================================================
// ALERTS
// ============================================================
function TabAlerts() {
  const { store } = useStore();
  const sevColor = { error:'#dc2626', warning:'#d97706', info:'#2563eb' };
  const sevBg = { error:'#fef2f2', warning:'#fffbeb', info:'#eff6ff' };
  const sevIcon = { error:'⚠', warning:'!', info:'i' };
  const counts = store.alerts.reduce((a, x) => { a[x.sev] = (a[x.sev] || 0) + 1; return a; }, {});

  return (
    <Page title="Alerts" subtitle="Real-time notifications · sorted newest first" accent="#7c3aed" icon="!">
      <StatGrid cols={4}>
        <StatCard label="Total" value={store.alerts.length} sub="last 24h" accent="#7c3aed" icon="∑"/>
        <StatCard label="Errors" value={counts.error || 0} sub="action required" accent="#dc2626" icon="⚠"/>
        <StatCard label="Warnings" value={counts.warning || 0} sub="review soon" accent="#d97706" icon="!"/>
        <StatCard label="Info" value={counts.info || 0} sub="informational" accent="#2563eb" icon="i"/>
      </StatGrid>

      <div className="card" style={{ padding: 0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--line)', display:'flex', justifyContent:'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Alert feed</span>
          <div style={{ display:'flex', gap: 6 }}>
            {['ALL','ERROR','WARN','INFO'].map(f => (
              <button key={f} className="btn btn-sm" style={{ padding:'4px 10px', fontSize: 11, background: f === 'ALL' ? '#0a0a0c' : 'transparent', color: f === 'ALL' ? 'white' : 'var(--ink-2)', borderColor: f === 'ALL' ? '#0a0a0c' : undefined }}>{f}</button>
            ))}
          </div>
        </div>
        <div style={{ maxHeight: 600, overflowY:'auto' }}>
          {store.alerts.map((a, i) => (
            <div key={a.id} className="row-line hover-row" style={{
              padding:'14px 18px',
              display:'flex', gap: 14, alignItems:'flex-start',
              borderLeft: '3px solid ' + sevColor[a.sev],
            }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: sevBg[a.sev], color: sevColor[a.sev], display:'flex', alignItems:'center', justifyContent:'center', fontSize: 14, fontWeight: 600 }}>{sevIcon[a.sev]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color:'var(--ink)' }}>{a.msg}</div>
                <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 4, display:'flex', gap: 12 }}>
                  <span>{fmtRelative(a.t)}</span>
                  <span className="mono">{fmtTime(a.t)}</span>
                  <Tag color={sevColor[a.sev]}>{a.sev.toUpperCase()}</Tag>
                </div>
              </div>
              <button className="btn btn-sm" style={{ background:'transparent', fontSize: 11 }}>Dismiss</button>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

// ============================================================
// WEATHER
// ============================================================
function TabWeather() {
  const { store } = useStore();
  return (
    <Page title="Weather" subtitle="Conditions in markets cities · sports relevance" accent="#0891b2" icon="☁">
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 14 }}>
        {store.weather.map((w, i) => (
          <WeatherCard key={i} {...w}/>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16, padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Weather → Sports markets correlation</div>
        <div style={{ fontSize: 11, color:'var(--ink-3)', marginBottom: 16 }}>Heavy precipitation in Kansas City, Buffalo, and Green Bay raises edge on under/lower-scoring outcomes by an average of <span className="mono" style={{ color:'var(--cyan)' }}>+3.4%</span> historically.</div>
        <div style={{ display:'flex', gap: 12 }}>
          {[
            { label:'NFL: Chiefs @ Bills (SNF)', edge:'+5.8%', side:'UNDER 45.5' },
            { label:'NFL: Packers @ Vikings', edge:'+4.1%', side:'UNDER 41.5' },
            { label:'NFL: Browns @ Steelers', edge:'+2.9%', side:'OVER 39.5' },
          ].map((m, i) => (
            <div key={i} className="card" style={{ flex: 1, padding: 14, background:'#ecfeff', borderColor:'#a5f3fc' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color:'#0e7490' }}>{m.label}</div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginTop: 8 }}>
                <Tag color="#0891b2" bg="white">{m.side}</Tag>
                <span className="mono" style={{ color:'#0891b2', fontWeight: 600 }}>{m.edge}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

function WeatherCard({ city, temp, cond, hum, rel }) {
  const Icon = () => {
    if (cond.includes('Snow') || cond.includes('frigid')) return <SnowIcon/>;
    if (cond.includes('Thunder')) return <StormIcon/>;
    if (cond.includes('rain') || cond.includes('Drizzle')) return <RainIcon/>;
    if (cond.includes('Clear')) return <SunIcon/>;
    return <CloudIcon/>;
  };
  const relColor = rel > 0.7 ? '#16a34a' : rel > 0.5 ? '#d97706' : '#a4a6ad';
  return (
    <div className="card card-hover" style={{ padding: 18, position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', right: -10, top: -10, opacity: 0.10, color:'#0891b2' }}><Icon/></div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color:'var(--ink)' }}>{city}</div>
          <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{cond}</div>
        </div>
      </div>
      <div className="mono" style={{ fontSize: 36, fontWeight: 500, color:'var(--ink)', marginTop: 8, letterSpacing:'-0.02em' }}>
        {temp}<span style={{ color:'var(--ink-3)', fontSize: 18 }}>°F</span>
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', marginTop: 12, fontSize: 11 }}>
        <span style={{ color:'var(--ink-3)' }}>humidity <span className="mono" style={{ color:'var(--ink-2)' }}>{hum}%</span></span>
        <span style={{ color: relColor, fontWeight: 500 }}>relevance <span className="mono">{(rel*100).toFixed(0)}%</span></span>
      </div>
      <div style={{ height: 4, background:'#f4f5f7', borderRadius: 2, marginTop: 6, overflow:'hidden' }}>
        <div style={{ width: (rel * 100) + '%', height:'100%', background: relColor, transition:'width .5s ease' }}/>
      </div>
    </div>
  );
}

const SunIcon  = () => <svg width="100" height="100" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.5"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const CloudIcon= () => <svg width="100" height="100" viewBox="0 0 24 24" fill="none"><path d="M6 18a4 4 0 0 1 0-8 6 6 0 0 1 11.6-1A4 4 0 0 1 18 18H6z" stroke="currentColor" strokeWidth="1.5"/></svg>;
const RainIcon = () => <svg width="100" height="100" viewBox="0 0 24 24" fill="none"><path d="M6 16a4 4 0 0 1 0-8 6 6 0 0 1 11.6-1A4 4 0 0 1 18 16H6zM8 19l-1 2M12 19l-1 2M16 19l-1 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const SnowIcon = () => <svg width="100" height="100" viewBox="0 0 24 24" fill="none"><path d="M12 2v20M4 6l16 12M4 18l16-12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const StormIcon= () => <svg width="100" height="100" viewBox="0 0 24 24" fill="none"><path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11.6-1A4 4 0 0 1 18 14h-3l-3 8 2-6h-4l3-8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>;

// ============================================================
// CRYPTO
// ============================================================
function TabCrypto() {
  const { store } = useStore();
  return (
    <Page title="Crypto" subtitle="Price action · 24h change · live spot" accent="#7c3aed" icon="◈">
      <StatGrid>
        {store.crypto.slice(0, 4).map(c => <CryptoCard key={c.sym} c={c}/>)}
      </StatGrid>
      <div style={{ marginTop: 4 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12, color:'var(--ink-3)', letterSpacing:'.06em', textTransform:'uppercase', fontWeight: 500 }}>More markets</span>
          <span className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>{store.crypto.length} assets · USD</span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 14 }}>
          {store.crypto.slice(4).map(c => <CryptoCard key={c.sym} c={c} compact/>)}
        </div>
      </div>

      <div className="card" style={{ padding: 0, marginTop: 16, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--line)' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Market data</span>
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background:'#fafbfc', color:'var(--ink-3)', fontSize: 11, textTransform:'uppercase', letterSpacing:'.06em' }}>
              {['Asset','Price','24h','7d','Volume','Trend'].map((h, i) => (
                <th key={h} style={{ padding:'10px 16px', textAlign: i === 0 ? 'left' : 'right', fontWeight: 500, borderBottom:'1px solid var(--line)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {store.crypto.map(c => {
              const ch7d = c.ch * (Math.random() * 2 + 0.4);
              const vol = c.price * 20000 * (0.5 + Math.random());
              return (
                <tr key={c.sym} className="row-line hover-row">
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap: 10 }}>
                      <div style={{ width: 22, height: 22, borderRadius:'50%', background: c.color, color:'white', fontSize: 10, fontWeight: 700, display:'flex', alignItems:'center', justifyContent:'center' }}>{c.sym[0]}</div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.name}</div>
                        <div className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>{c.sym}/USD</div>
                      </div>
                    </div>
                  </td>
                  <td className="mono" style={{ padding:'12px 16px', textAlign:'right' }}>
                    <AnimatedNumber value={c.price} format={v => '$' + v.toLocaleString('en-US', { maximumFractionDigits: v < 10 ? 4 : 2, minimumFractionDigits: v < 10 ? 4 : 2 })} flashOnChange/>
                  </td>
                  <td className="mono" style={{ padding:'12px 16px', textAlign:'right', color: c.ch >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{fmtPct(c.ch, 2)}</td>
                  <td className="mono" style={{ padding:'12px 16px', textAlign:'right', color: ch7d >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{fmtPct(ch7d, 2)}</td>
                  <td className="mono" style={{ padding:'12px 16px', textAlign:'right', color:'var(--ink-3)' }}>${fmtCompact(vol)}</td>
                  <td style={{ padding:'8px 16px', textAlign:'right' }}>
                    <Sparkline data={c.spark} width={100} height={26} color={c.ch >= 0 ? '#16a34a' : '#dc2626'}/>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Page>
  );
}

function CryptoCard({ c, compact = false }) {
  const up = c.ch >= 0;
  return (
    <div className="card card-hover" style={{ padding: 16, position:'relative', overflow:'hidden' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 6 }}>
        <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius:'50%', background: c.color, color:'white', fontSize: 11, fontWeight: 700, display:'flex', alignItems:'center', justifyContent:'center' }}>{c.sym[0]}</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>{c.sym}</div>
            <div style={{ fontSize: 10, color:'var(--ink-4)' }}>{c.name}</div>
          </div>
        </div>
        <Tag color={up ? '#16a34a' : '#dc2626'}>{fmtPct(c.ch, 2)}</Tag>
      </div>
      <div className="mono" style={{ fontSize: compact ? 18 : 22, fontWeight: 500, letterSpacing:'-0.02em', marginTop: 4 }}>
        <AnimatedNumber value={c.price} format={v => '$' + v.toLocaleString('en-US', { maximumFractionDigits: v < 10 ? 4 : 2, minimumFractionDigits: v < 10 ? 4 : 2 })} flashOnChange/>
      </div>
      <div style={{ marginTop: 8 }}>
        <Sparkline data={c.spark} width={300} height={compact ? 28 : 36} color={up ? '#16a34a' : '#dc2626'}/>
      </div>
    </div>
  );
}

Object.assign(window, {
  TabRisk, TabArb, TabAnalytics, TabAlerts, TabWeather, TabCrypto,
});
