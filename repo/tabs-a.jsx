// ============================================================
// Tab content: Trade, Signals, P&L, Order Book, Sports, System
// ============================================================

// ------- Page chrome -------
function Page({ title, subtitle, accent, icon, children, right }) {
  return (
    <div className="fade-in" style={{ maxWidth: 1600, margin:'0 auto', padding: '24px 24px 48px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 20 }}>
        <div style={{ display:'flex', alignItems:'center', gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: accent + '14', color: accent, display:'flex', alignItems:'center', justifyContent:'center', fontSize: 18, fontWeight: 600 }}>{icon}</div>
          <div>
            <div style={{ display:'flex', alignItems:'baseline', gap: 8 }}>
              <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing:'-0.02em', margin: 0 }}>{title}</h1>
              <span style={{ fontSize: 12, color:'var(--ink-3)' }}>{subtitle}</span>
            </div>
          </div>
        </div>
        <div>{right}</div>
      </div>
      {children}
    </div>
  );
}

function StatGrid({ children, cols = 4 }) {
  return <div style={{ display:'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14, marginBottom: 16 }}>{children}</div>;
}

// ============================================================
// TRADE
// ============================================================
function TabTrade() {
  const { store, pushToast } = useStore();
  const [selected, setSelected] = useState(store.openPositions[0]);
  const [form, setForm] = useState({
    marketId: store.openPositions[0].id,
    venue: store.openPositions[0].venue,
    side: store.openPositions[0].side,
    price: store.openPositions[0].price,
    size: 500,
  });
  const [submitting, setSubmitting] = useState(false);

  const select = (p) => {
    setSelected(p);
    setForm({ marketId: p.id, venue: p.venue, side: p.side, price: p.price, size: form.size });
  };
  const onChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = (e) => {
    e?.preventDefault?.();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      pushToast({ msg: 'Order filled: ' + form.side + ' ' + form.size + ' @ ' + Math.round(Number(form.price) * 100) + '¢ on ' + form.marketId, color: '#10b981' });
    }, 700);
  };

  const winRate = store.winRate;

  return (
    <Page title="Execute Trade" subtitle="Live order management · all venues" accent="#2563eb" icon="⚡">
      <StatGrid>
        <StatCard label="Bankroll" animatedValue={store.bankroll} format={v => fmtMoney(v, 0)} accent="#2563eb" icon="◐" />
        <StatCard label="Open P&L" animatedValue={store.openPnL || 0} format={v => (v >= 0 ? '+' : '−') + fmtMoney(Math.abs(v), 2).replace('-','')} accent="#2563eb" icon="↗" />
        <StatCard label="Positions" value={store.openPositions.length} sub={`${fmtMoney(store.openPositions.reduce((s,p)=>s+p.size*p.price, 0), 0)} exposure`} accent="#2563eb" icon="◰" />
        <StatCard label="Win Rate" value={fmtPctRaw(winRate * 100, 1)} sub="last 30 days" accent="#2563eb" icon="◑" />
      </StatGrid>

      <div style={{ display:'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
        {/* Open positions */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom: '1px solid var(--line)' }}>
            <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>Open Positions</span>
              <span style={{ fontSize: 11, color:'var(--ink-3)' }}>{store.openPositions.length} active</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap: 8, fontSize: 11, color:'var(--ink-3)' }}>
              <span className="dot" style={{ background:'var(--pos)', color:'var(--pos)' }}/> live
            </div>
          </div>
          <div style={{ maxHeight: 560, overflowY:'auto' }}>
            {store.openPositions.map(p => {
              const isSel = selected?.id === p.id;
              const pnlPct = ((p.price - p.entry) / p.entry) * 100 * (p.side === 'YES' ? 1 : -1);
              return (
                <div key={p.id} onClick={() => select(p)} className="hover-row row-line" style={{
                  padding: '14px 18px', cursor:'pointer',
                  background: isSel ? '#eff6ff' : 'transparent',
                  borderLeft: isSel ? '2px solid #2563eb' : '2px solid transparent',
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap: 12 }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display:'flex', alignItems:'center', gap: 6, marginBottom: 4 }}>
                        <Tag color={p.venue === 'Kalshi' ? '#2563eb' : '#7c3aed'}>{p.venue}</Tag>
                        <Tag color={p.side === 'YES' ? '#16a34a' : '#dc2626'}>{p.side}</Tag>
                        <span className="mono" style={{ fontSize: 10, color:'var(--ink-4)' }}>{p.id}</span>
                      </div>
                      <div style={{ fontSize: 13, color:'var(--ink)', fontWeight: 500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 4, display:'flex', gap: 12 }}>
                        <span>Entry <span className="mono" style={{ color:'var(--ink-2)' }}>{Math.round(p.entry * 100)}¢</span></span>
                        <span>Size <span className="mono" style={{ color:'var(--ink-2)' }}>${p.size.toLocaleString()}</span></span>
                      </div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div className="mono" style={{ fontSize: 16, fontWeight: 500 }}>
                        <AnimatedNumber value={p.price * 100} format={v => Math.round(v) + '¢'} flashOnChange/>
                      </div>
                      <div className="mono" style={{ fontSize: 12, color: p.pnl >= 0 ? 'var(--pos)' : 'var(--neg)', marginTop: 2 }}>
                        <AnimatedNumber value={p.pnl} format={v => (v >= 0 ? '+$' : '−$') + Math.abs(v).toFixed(2)} flashOnChange/>
                      </div>
                      <div style={{ fontSize: 10, color: pnlPct >= 0 ? 'var(--pos)' : 'var(--neg)', fontFamily:'var(--mono)' }}>{fmtPct(pnlPct, 1)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Execute Trade form */}
        <div className="card" style={{ padding: 20, alignSelf:'start', position:'sticky', top: 144 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 16 }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Execute Trade</span>
            <Tag color="#2563eb" bg="#eff6ff">LIVE</Tag>
          </div>

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap: 12 }}>
            <div>
              <Label>Market ID</Label>
              <input className="input mono" value={form.marketId} onChange={e => onChange('marketId', e.target.value)}/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <Label>Venue</Label>
                <select className="select" value={form.venue} onChange={e => onChange('venue', e.target.value)}>
                  <option>Kalshi</option>
                  <option>Polymarket</option>
                  <option>PredictIt</option>
                </select>
              </div>
              <div>
                <Label>Side</Label>
                <select className="select" value={form.side} onChange={e => onChange('side', e.target.value)}>
                  <option>YES</option>
                  <option>NO</option>
                </select>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <Label>Price (¢)</Label>
                <div style={{ position:'relative' }}>
                  <input className="input mono" type="number" min="1" max="99" value={Math.round(Number(form.price) * 100)} onChange={e => onChange('price', e.target.value / 100)}/>
                  <span style={{ position:'absolute', right: 12, top:'50%', transform:'translateY(-50%)', color:'var(--ink-4)', fontSize: 11 }}>¢</span>
                </div>
              </div>
              <div>
                <Label>Size (USD)</Label>
                <input className="input mono" type="number" value={form.size} onChange={e => onChange('size', e.target.value)}/>
              </div>
            </div>

            <SliderQuick value={Number(form.size)} onChange={v => onChange('size', v)} bankroll={store.bankroll}/>

            <div style={{ background:'#f8f9fb', borderRadius: 10, padding: 12, marginTop: 4, fontSize: 12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', color:'var(--ink-3)' }}>
                <span>Notional</span>
                <span className="mono" style={{ color:'var(--ink-2)' }}>{fmtMoney(Number(form.size) * Number(form.price), 2)}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', color:'var(--ink-3)', marginTop: 4 }}>
                <span>Max payout</span>
                <span className="mono" style={{ color:'var(--ink-2)' }}>{fmtMoney(Number(form.size), 2)}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', color:'var(--ink-3)', marginTop: 4 }}>
                <span>Implied probability</span>
                <span className="mono" style={{ color:'var(--ink-2)' }}>{Math.round(Number(form.price) * 100)}%</span>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-blue" style={{ marginTop: 6, padding: '12px 16px', fontWeight: 500 }}>
              {submitting ? <><span className="spinner"/> Submitting…</> : <>Submit Order
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </>}
            </button>
            <button type="button" className="btn" style={{ background:'transparent' }}>Preview only</button>
          </form>
        </div>
      </div>
    </Page>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 10, color:'var(--ink-3)', letterSpacing:'.06em', textTransform:'uppercase', fontWeight: 500, marginBottom: 6 }}>{children}</div>;
}

function SliderQuick({ value, onChange, bankroll }) {
  const presets = [100, 500, 1000, 2500];
  return (
    <div style={{ display:'flex', gap: 6 }}>
      {presets.map(p => (
        <button type="button" key={p} onClick={() => onChange(p)} className="btn btn-sm" style={{ flex: 1, padding:'6px 0', fontSize: 11, background: value === p ? '#eff6ff' : 'transparent', borderColor: value === p ? '#bfdbfe' : undefined, color: value === p ? '#1d4ed8' : 'var(--ink-2)' }}>
          ${p >= 1000 ? (p / 1000) + 'k' : p}
        </button>
      ))}
      <button type="button" onClick={() => onChange(Math.round(bankroll * 0.05))} className="btn btn-sm" style={{ flex: 1, padding:'6px 0', fontSize: 11, background: 'transparent' }}>5%</button>
    </div>
  );
}

// ============================================================
// SIGNALS
// ============================================================
function TabSignals() {
  const { store, pushToast } = useStore();
  const [refreshedAt, setRefreshedAt] = useState(new Date());
  useInterval(() => setRefreshedAt(new Date()), 8000);

  const kalshi = store.signals.filter(s => s.venue === 'Kalshi');
  const poly   = store.signals.filter(s => s.venue === 'Polymarket');
  const avg = (store.signals.reduce((s, x) => s + x.score, 0) / store.signals.length);

  return (
    <Page title="Signals" subtitle="ORACLE candidates · live edge analysis" accent="#059669" icon="📡"
      right={<div style={{ display:'flex', alignItems:'center', gap: 8, fontSize: 11, color:'var(--ink-3)' }}>
        <span className="dot" style={{ background:'var(--emerald)', color:'var(--emerald)' }}/>
        <span>Auto-refresh · refreshed at <span className="mono" style={{ color:'var(--ink-2)' }}>{fmtTime(refreshedAt)}</span></span>
      </div>}
    >
      <StatGrid>
        <StatCard label="Total Signals" value={store.signals.length} sub="across all venues" accent="#059669" icon="∑"/>
        <StatCard label="Kalshi" value={kalshi.length} sub="active candidates" accent="#2563eb" icon="◧"/>
        <StatCard label="Polymarket" value={poly.length} sub="active candidates" accent="#7c3aed" icon="◨"/>
        <StatCard label="Avg Score" value={(avg * 100).toFixed(1) + '%'} sub="ORACLE confidence" accent="#059669" icon="◯"/>
      </StatGrid>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 16 }}>
        <SignalsColumn title="Kalshi" venueColor="#2563eb" venueBg="#eff6ff" signals={kalshi} onExecute={s => pushToast({ msg: 'Executing ' + s.id + ' (' + s.side + ' @ ' + Math.round(s.price*100) + '¢)' })}/>
        <SignalsColumn title="Polymarket" venueColor="#7c3aed" venueBg="#f5f3ff" signals={poly} onExecute={s => pushToast({ msg: 'Executing ' + s.id + ' (' + s.side + ' @ ' + Math.round(s.price*100) + '¢)' })}/>
      </div>
    </Page>
  );
}

function SignalsColumn({ title, venueColor, venueBg, signals, onExecute }) {
  return (
    <div className="card" style={{ padding: 0, overflow:'hidden' }}>
      <div style={{ padding: '14px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', background: venueBg, borderBottom: '1px solid ' + venueColor + '22' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: venueColor }}>{title}</span>
        <span style={{ fontSize: 11, color: venueColor, fontFamily:'var(--mono)' }}>{signals.length} active</span>
      </div>
      <div>
        {signals.map(s => {
          const scoreColor = s.score >= 0.8 ? '#16a34a' : s.score >= 0.7 ? '#0284c7' : '#a4a6ad';
          return (
            <div key={s.id} className="row-line hover-row" style={{ padding: '14px 18px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap: 6, marginBottom: 4 }}>
                    <span className="mono" style={{ fontSize: 10, color:'var(--ink-4)' }}>{s.id}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color:'var(--ink)' }}>{s.title}</div>
                  <div style={{ display:'flex', alignItems:'center', gap: 12, marginTop: 8 }}>
                    <Tag color={s.side === 'YES' ? '#16a34a' : '#dc2626'}>{s.side}</Tag>
                    <span style={{ fontSize: 11, color:'var(--ink-3)' }}>price <span className="mono" style={{ color:'var(--ink-2)' }}>{Math.round(s.price * 100)}¢</span></span>
                    <span style={{ fontSize: 11, color:'var(--ink-3)' }}>edge <span className="mono" style={{ color:'var(--emerald)' }}>+{s.edge.toFixed(1)}%</span></span>
                  </div>
                </div>
                <div style={{ textAlign:'right', display:'flex', flexDirection:'column', alignItems:'flex-end', gap: 6 }}>
                  <div style={{
                    padding:'3px 8px', borderRadius: 6,
                    fontSize: 11, fontWeight: 600,
                    color: scoreColor, background: scoreColor + '14',
                    fontFamily: 'var(--mono)',
                  }}>{(s.score * 100).toFixed(0)}</div>
                  <button onClick={() => onExecute(s)} className="btn btn-sm btn-emerald" style={{ padding:'6px 12px' }}>Execute</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// P&L
// ============================================================
function TabPnL() {
  const { store } = useStore();
  const totalTrades = store.tradeHistory.length + 412; // include historical
  return (
    <Page title="P&L" subtitle="Equity curve · trade history" accent="#16a34a" icon="📈">
      <StatGrid>
        <StatCard label="Total P&L" animatedValue={store.pnlAll} format={v => (v >= 0 ? '+' : '−') + fmtMoney(Math.abs(v), 0).replace('-','')} sub="all-time" accent="#16a34a" icon="↗"/>
        <StatCard label="Bankroll" animatedValue={store.bankroll} format={v => fmtMoney(v, 0)} sub={`from ${fmtMoney(48000, 0)} initial`} accent="#16a34a" icon="◐"/>
        <StatCard label="Total Trades" value={totalTrades.toLocaleString()} sub="filled orders" accent="#16a34a" icon="∑"/>
        <StatCard label="Win Rate" value={fmtPctRaw(store.winRate * 100, 1)} sub="last 30 days" accent="#16a34a" icon="◑"/>
      </StatGrid>

      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Equity curve</div>
            <div style={{ fontSize: 11, color:'var(--ink-3)' }}>90 days · daily close + live</div>
          </div>
          <div style={{ display:'flex', gap: 4 }}>
            {['1D','1W','1M','3M','YTD','ALL'].map((p, i) => (
              <button key={p} className="btn btn-sm" style={{ padding:'5px 10px', fontSize: 11, background: i === 3 ? '#dcfce7' : 'transparent', borderColor: i === 3 ? '#bbf7d0' : undefined, color: i === 3 ? '#166534' : 'var(--ink-2)' }}>{p}</button>
            ))}
          </div>
        </div>
        <AreaChart data={store.equityCurve} height={280} color="#16a34a"/>
      </div>

      <div className="card" style={{ padding: 0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--line)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Trade history</span>
          <span style={{ fontSize: 11, color:'var(--ink-3)' }}>showing 24 of {store.tradeHistory.length}</span>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background:'#f8f9fb', color:'var(--ink-3)', fontSize: 11, textTransform:'uppercase', letterSpacing:'.06em' }}>
                {['Time','Market','Side','Price','Size','P&L','Status'].map(h => (
                  <th key={h} style={{ textAlign: h === 'P&L' || h === 'Price' || h === 'Size' ? 'right' : 'left', padding: '10px 16px', fontWeight: 500, borderBottom: '1px solid var(--line)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {store.tradeHistory.slice(0, 24).map((t, i) => (
                <tr key={i} className="row-line hover-row">
                  <td className="mono" style={{ padding:'10px 16px', color:'var(--ink-3)', fontSize: 12 }}>{fmtTime(t.time)}</td>
                  <td style={{ padding:'10px 16px', color:'var(--ink-2)' }}>{t.market}</td>
                  <td style={{ padding:'10px 16px' }}><Tag color={t.side === 'YES' ? '#16a34a' : '#dc2626'}>{t.side}</Tag></td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right' }}>{Math.round(t.price * 100)}¢</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right' }}>${t.size.toLocaleString()}</td>
                  <td className="mono" style={{ padding:'10px 16px', textAlign:'right', color: t.pnl >= 0 ? 'var(--pos)' : 'var(--neg)', fontWeight: 500 }}>{(t.pnl >= 0 ? '+' : '−') + '$' + Math.abs(t.pnl).toFixed(2)}</td>
                  <td style={{ padding:'10px 16px' }}><Tag color={t.status === 'FILLED' ? '#16a34a' : '#d97706'}>{t.status}</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Page>
  );
}

// ============================================================
// ORDER BOOK
// ============================================================
function TabOrderBook() {
  const { store, setStore } = useStore();
  const ob = store.orderBook;
  const maxSize = Math.max(...ob.bids.map(b => b.size), ...ob.asks.map(a => a.size));
  const spread = ob.asks[0].price - ob.bids[0].price;
  const mid = (ob.asks[0].price + ob.bids[0].price) / 2;

  const [marketId, setMarketId] = useState(ob.marketId);
  const [venue, setVenue] = useState(ob.venue);

  return (
    <Page title="Order Book" subtitle="Live depth · auto-refresh 5s" accent="#ea580c" icon="📖"
      right={<div style={{ display:'flex', alignItems:'center', gap: 8, fontSize: 11, color:'var(--ink-3)' }}>
        <span className="dot" style={{ background:'var(--orange)', color:'var(--orange)' }}/> streaming
      </div>}
    >
      <div className="card" style={{ padding: 16, marginBottom: 16, display:'flex', alignItems:'center', gap: 10 }}>
        <div style={{ flex: 2 }}>
          <Label>Market ID</Label>
          <input className="input mono" value={marketId} onChange={e => setMarketId(e.target.value)}/>
        </div>
        <div style={{ flex: 1 }}>
          <Label>Venue</Label>
          <select className="select" value={venue} onChange={e => setVenue(e.target.value)}>
            <option>Kalshi</option><option>Polymarket</option><option>PredictIt</option>
          </select>
        </div>
        <button className="btn" style={{ background:'var(--orange)', color:'white', borderColor:'var(--orange)', marginTop: 22, padding:'10px 18px' }}>Load Book</button>
      </div>

      {/* Mid + spread summary */}
      <div className="card" style={{ padding: 16, marginBottom: 16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ display:'flex', gap: 32 }}>
          <Mini label="Best Bid" value={fmtCents(ob.bids[0].price)} color="#16a34a"/>
          <Mini label="Best Ask" value={fmtCents(ob.asks[0].price)} color="#dc2626"/>
          <Mini label="Mid" value={(mid * 100).toFixed(1) + '¢'} color="#0a0a0c"/>
          <Mini label="Spread" value={(spread * 100).toFixed(1) + '¢'} color="#d97706"/>
        </div>
        <div className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>{marketId} · {venue}</div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 16 }}>
        {/* BIDS */}
        <div className="card" style={{ padding: 0, overflow:'hidden' }}>
          <div style={{ padding:'12px 18px', background:'#f0fdf4', display:'flex', justifyContent:'space-between', borderBottom:'1px solid #bbf7d055' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color:'#16a34a' }}>BIDS · YES</span>
            <span className="mono" style={{ fontSize: 11, color:'#166534' }}>{ob.bids.reduce((s, b) => s + b.size, 0).toFixed(0)} total</span>
          </div>
          <div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'8px 18px', fontSize: 10, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.06em' }}>
              <span>Price</span>
              <span style={{ textAlign:'right' }}>Size</span>
              <span style={{ textAlign:'right' }}>Total</span>
            </div>
            {ob.bids.map((b, i) => {
              const totalAtLevel = ob.bids.slice(0, i+1).reduce((s, x) => s + x.size, 0);
              const pct = (b.size / maxSize) * 100;
              return (
                <div key={i} className="row-line" style={{ position:'relative', display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'10px 18px', fontSize: 13 }}>
                  <div className="depth-bar" style={{ right: 0, background:'#16a34a', width: pct + '%' }}/>
                  <span className="mono" style={{ color:'#16a34a', fontWeight: 500, position:'relative' }}>{fmtCents(b.price)}</span>
                  <span className="mono" style={{ textAlign:'right', position:'relative' }}>${b.size.toFixed(0)}</span>
                  <span className="mono" style={{ textAlign:'right', position:'relative', color:'var(--ink-3)' }}>${totalAtLevel.toFixed(0)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ASKS */}
        <div className="card" style={{ padding: 0, overflow:'hidden' }}>
          <div style={{ padding:'12px 18px', background:'#fef2f2', display:'flex', justifyContent:'space-between', borderBottom:'1px solid #fecaca55' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color:'#dc2626' }}>ASKS · NO</span>
            <span className="mono" style={{ fontSize: 11, color:'#991b1b' }}>{ob.asks.reduce((s, a) => s + a.size, 0).toFixed(0)} total</span>
          </div>
          <div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'8px 18px', fontSize: 10, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.06em' }}>
              <span>Price</span>
              <span style={{ textAlign:'right' }}>Size</span>
              <span style={{ textAlign:'right' }}>Total</span>
            </div>
            {ob.asks.map((a, i) => {
              const totalAtLevel = ob.asks.slice(0, i+1).reduce((s, x) => s + x.size, 0);
              const pct = (a.size / maxSize) * 100;
              return (
                <div key={i} className="row-line" style={{ position:'relative', display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'10px 18px', fontSize: 13 }}>
                  <div className="depth-bar" style={{ left: 0, background:'#dc2626', width: pct + '%' }}/>
                  <span className="mono" style={{ color:'#dc2626', fontWeight: 500, position:'relative' }}>{fmtCents(a.price)}</span>
                  <span className="mono" style={{ textAlign:'right', position:'relative' }}>${a.size.toFixed(0)}</span>
                  <span className="mono" style={{ textAlign:'right', position:'relative', color:'var(--ink-3)' }}>${totalAtLevel.toFixed(0)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Page>
  );
}

function Mini({ label, value, color = '#0a0a0c' }) {
  return (
    <div>
      <div style={{ fontSize: 10, color:'var(--ink-3)', letterSpacing:'.08em', textTransform:'uppercase', fontWeight: 500 }}>{label}</div>
      <div className="mono" style={{ fontSize: 18, fontWeight: 500, color, marginTop: 2 }}>{value}</div>
    </div>
  );
}

// ============================================================
// SPORTS (Ghost trades)
// ============================================================
function TabSports() {
  const { store } = useStore();
  const totalEvents = store.ghost.length;
  const wouldFire = store.ghost.filter(g => g.fire).length;
  const avgScore = store.ghost.reduce((s, g) => s + g.score, 0) / totalEvents;

  return (
    <Page title="Sports" subtitle="Ghost trades — no real money · what would ORACLE do?" accent="#52525b" icon="👻"
      right={<Tag color="#52525b" bg="#f4f4f5">DRY-RUN MODE</Tag>}
    >
      <StatGrid cols={3}>
        <StatCard label="Total Events" value={totalEvents} sub="live tonight" accent="#52525b" icon="∑"/>
        <StatCard label="Would Fire" value={wouldFire} sub={`${((wouldFire/totalEvents)*100).toFixed(0)}% conversion`} accent="#16a34a" icon="◉"/>
        <StatCard label="Avg Score" value={(avgScore*100).toFixed(0)+'%'} sub="signal confidence" accent="#52525b" icon="◯"/>
      </StatGrid>

      <div className="card" style={{ padding: 0, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--line)', display:'flex', justifyContent:'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Tonight's events</span>
          <span style={{ fontSize: 11, color:'var(--ink-3)' }}>{wouldFire} would-fire · {totalEvents - wouldFire} no-signal</span>
        </div>
        <div>
          {store.ghost.map((g, i) => (
            <div key={i} className="row-line hover-row" style={{ padding:'14px 18px', display:'grid', gridTemplateColumns:'1fr auto auto auto auto', gap: 16, alignItems:'center' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{g.event}</div>
                <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>kickoff in {Math.floor(Math.random() * 5 + 1)}h {Math.floor(Math.random() * 60)}m</div>
              </div>
              {g.fire
                ? <Tag color="#16a34a" bg="#dcfce7">▲ WOULD FIRE</Tag>
                : <Tag color="#52525b" bg="#f4f4f5">— NO SIGNAL</Tag>}
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize: 10, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.06em' }}>Score</div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 500, color: g.fire ? 'var(--emerald)' : 'var(--ink-3)' }}>{(g.score*100).toFixed(0)}%</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize: 10, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.06em' }}>Edge</div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 500, color: g.fire ? 'var(--emerald)' : 'var(--ink-3)' }}>{g.fire ? '+' : ''}{g.edge.toFixed(1)}%</div>
              </div>
              <Tag color={g.side === 'YES' ? '#16a34a' : '#dc2626'}>{g.side}</Tag>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

// ============================================================
// SYSTEM
// ============================================================
function TabSystem() {
  const { store } = useStore();
  const [logs, setLogs] = useState(() => {
    const seed = store.logsSeed;
    const arr = [];
    for (let i = 0; i < 60; i++) {
      const s = seed[i % seed.length];
      arr.push({ id: i, lvl: s.lvl, text: s.text, t: new Date(Date.now() - (60 - i) * 8 * 1000) });
    }
    return arr;
  });
  const logRef = useRef(null);

  // append logs over time
  useInterval(() => {
    const seed = store.logsSeed;
    const s = seed[Math.floor(Math.random() * seed.length)];
    setLogs(prev => [...prev.slice(-200), { id: Date.now(), lvl: s.lvl, text: s.text, t: new Date() }]);
  }, 1400);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const upH = (s) => {
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  const lvlColor = { error:'#dc2626', warning:'#d97706', info:'#52525b', debug:'#a4a6ad' };
  const lvlBg    = { error:'#fee2e2', warning:'#fed7aa', info:'#f4f4f5', debug:'#f8f9fb' };

  return (
    <Page title="System" subtitle="Daemons · live logs · health" accent="#334155" icon="⚙">
      <StatGrid>
        <DaemonCard name="ORACLE daemon" status="up" uptime={upH(store.daemons.oracle.uptime)} version={store.daemons.oracle.version}/>
        <DaemonCard name="TRADER daemon" status="up" uptime={upH(store.daemons.trader.uptime)} version={store.daemons.trader.version}/>
        <StatCard label="Uptime" value={upH(store.daemons.oracle.uptime)} sub="last restart 14 May 04:12" accent="#334155" icon="⏱"/>
        <StatCard label="Version" value={store.daemons.oracle.version} sub="branch · main · prod" accent="#334155" icon="⌗"/>
      </StatGrid>

      <div className="card" style={{ padding: 0, overflow:'hidden' }}>
        <div style={{ padding:'12px 18px', borderBottom:'1px solid var(--line)', display:'flex', justifyContent:'space-between', alignItems:'center', background:'#fafbfc' }}>
          <div style={{ display:'flex', alignItems:'center', gap: 10 }}>
            <span className="dot" style={{ background:'#16a34a', color:'#16a34a' }}/>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Live log stream</span>
            <span className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>logs.aggregate · /var/log/oracle/*</span>
          </div>
          <div style={{ display:'flex', gap: 6, fontSize: 10 }}>
            {['ALL','ERROR','WARN','INFO','DEBUG'].map(f => (
              <button key={f} className="btn btn-sm" style={{ padding:'4px 8px', fontSize: 10, background: f === 'ALL' ? '#0a0a0c' : 'transparent', color: f === 'ALL' ? 'white' : 'var(--ink-2)', borderColor: f === 'ALL' ? '#0a0a0c' : undefined }}>{f}</button>
            ))}
          </div>
        </div>
        <div ref={logRef} className="terminal" style={{ height: 460, overflowY: 'auto', padding: '12px 18px' }}>
          {logs.map(l => (
            <div key={l.id} style={{ display:'flex', gap: 10, padding: '3px 0', alignItems:'baseline' }}>
              <span style={{ color:'#a4a6ad', fontSize: 11 }}>{fmtTime(l.t)}</span>
              <span style={{
                fontSize: 10, padding:'1px 6px', borderRadius: 4, fontWeight: 600,
                color: lvlColor[l.lvl], background: lvlBg[l.lvl], textTransform: 'uppercase', letterSpacing: '.04em',
                minWidth: 60, textAlign:'center',
              }}>{l.lvl}</span>
              <span style={{ color: l.lvl === 'error' ? '#991b1b' : l.lvl === 'warning' ? '#92400e' : '#3c3f47' }}>{l.text}</span>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

function DaemonCard({ name, status, uptime, version }) {
  return (
    <div className="card card-hover" style={{ padding: 16, position:'relative' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontSize: 11, color:'var(--ink-3)', textTransform:'uppercase', letterSpacing:'.08em', fontWeight: 500 }}>{name}</span>
        <span className="dot" style={{ background:'var(--pos)', color:'var(--pos)' }}/>
      </div>
      <div style={{ display:'flex', alignItems:'baseline', gap: 8, marginTop: 6 }}>
        <span className="stat-num" style={{ fontSize: 22, color:'var(--pos)' }}>● UP</span>
        <span className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>healthy</span>
      </div>
      <div style={{ marginTop: 8, display:'flex', gap: 16, fontSize: 11, color:'var(--ink-3)' }}>
        <span>uptime <span className="mono" style={{ color:'var(--ink-2)' }}>{uptime}</span></span>
        <span>v <span className="mono" style={{ color:'var(--ink-2)' }}>{version}</span></span>
      </div>
    </div>
  );
}

Object.assign(window, {
  Page, StatGrid, Label,
  TabTrade, TabSignals, TabPnL, TabOrderBook, TabSports, TabSystem,
});
