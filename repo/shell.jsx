// ============================================================
// Shell: Login, Header, TabBar
// ============================================================

// ------- Login overlay -------
function Login({ onUnlock }) {
  const [pw, setPw] = useState('');
  const [pulse, setPulse] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const submit = (e) => {
    e?.preventDefault?.();
    if (!pw) {setPulse(true);setTimeout(() => setPulse(false), 500);return;}
    setLoading(true);
    setErr('');
    setTimeout(() => {
      // accept anything non-empty
      setLoading(false);
      onUnlock();
    }, 700);
  };

  // Animated background grid
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'var(--bg)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div className="login-bg">
        <svg>
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#e7e8ec" strokeWidth="1" />
            </pattern>
            <radialGradient id="rg" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <rect width="100%" height="100%" fill="url(#rg)" />
        </svg>
      </div>

      {/* Floating decorative tickers */}
      <FloatingTickers />

      <form onSubmit={submit} className={"card pop-in " + (pulse ? 'shake' : '')} style={{
        width: 420, padding: 36, position: 'relative', zIndex: 2,
        boxShadow: 'var(--shadow-lg)',
        borderRadius: 20
      }}>
        <style>{`
          .shake { animation: shake 0.45s cubic-bezier(.36,.07,.19,.97); }
          @keyframes shake {
            10%,90% { transform: translateX(-1px); }
            20%,80% { transform: translateX(2px); }
            30%,50%,70% { transform: translateX(-4px); }
            40%,60% { transform: translateX(4px); }
          }
        `}</style>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <Logo />
          <div>
            <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em' }}>Oracle Trader</div>
            <div style={{ fontSize: 11, color: 'var(--ink-3)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>v2.14 · prod</div>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.01em' }}>
            Welcome back, <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: 400 }}>trader</span>.
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>Enter your passphrase to resume the session.</div>
        </div>

        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--ink-3)', marginBottom: 6, letterSpacing: '.05em', textTransform: 'uppercase' }}>Passphrase</label>
        <div style={{ position: 'relative', marginBottom: 6 }}>
          <input
            autoFocus type="password" className="input mono"
            value={pw} onChange={(e) => setPw(e.target.value)}
            placeholder="••••••••••••"
            style={{ paddingLeft: 38, fontSize: 14, letterSpacing: '0.15em', backgroundColor: "rgb(255, 253, 252)", borderStyle: "solid", borderColor: "rgb(24, 23, 21)" }} />
          
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#a4a6ad' }}>
            <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2zm10-13V7a4 4 0 0 0-8 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
        {err && <div style={{ color: 'var(--neg)', fontSize: 12, marginTop: 6 }}>{err}</div>}

        <button type="submit" className="btn btn-blue" disabled={loading} style={{ width: '100%', marginTop: 18, padding: '12px 16px', fontSize: 14, fontWeight: 500, backgroundColor: "rgb(6, 6, 6)" }}>
          {loading ? <><span className="spinner" /> Authenticating…</> : <>Enter Dashboard
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </>}
        </button>

        <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--ink-3)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="dot" style={{ background: 'var(--pos)', color: 'var(--pos)' }} />
            <span>ORACLE · TRADER online</span>
          </span>
          <span className="mono" style={{ fontSize: 10 }}>fingerprint · 8c3f·4a91·ee72</span>
        </div>
      </form>

      <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, textAlign: 'center', fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--mono)' }}>
        encrypted at rest · session is sandboxed · trades are mocked
      </div>
    </div>);

}

function FloatingTickers() {
  // Subtle floating prediction-market tickers around the login card
  const items = [
  { t: 'DEM·2024', p: '42¢', d: '+0.4', pos: [8, 14] },
  { t: 'BTC·100K', p: '68¢', d: '-0.2', pos: [82, 18] },
  { t: 'FED·CUT', p: '61¢', d: '+0.3', pos: [6, 78] },
  { t: 'CHIEFS·SB', p: '34¢', d: '+0.8', pos: [84, 76] },
  { t: 'CPI·3.2', p: '74¢', d: '-0.1', pos: [16, 44] },
  { t: 'OPENAI·IPO', p: '22¢', d: '+0.5', pos: [78, 48] }];

  return (
    <>
      {items.map((it, i) =>
      <div key={i} className="card" style={{
        position: 'absolute', top: it.pos[1] + '%', left: it.pos[0] + '%',
        padding: '8px 12px', fontSize: 11, opacity: 0.55, zIndex: 1,
        animation: `float${i} ${8 + i}s ease-in-out infinite`
      }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="mono" style={{ color: 'var(--ink-2)' }}>{it.t}</span>
            <span className="mono" style={{ color: 'var(--ink)' }}>{it.p}</span>
            <span className="mono" style={{ color: it.d.startsWith('+') ? 'var(--pos)' : 'var(--neg)' }}>{it.d}</span>
          </div>
          <style>{`
            @keyframes float${i} {
              0%,100% { transform: translateY(0); }
              50% { transform: translateY(${i % 2 === 0 ? '-' : ''}12px); }
            }
          `}</style>
        </div>
      )}
    </>);

}

// ------- Logo -------
function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="lgo" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#0a0a0c" />
          <stop offset="100%" stopColor="#3c3f47" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#lgo)" />
      <circle cx="16" cy="16" r="7" fill="none" stroke="white" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="2.5" fill="white" />
      <line x1="16" y1="3" x2="16" y2="7" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="16" y1="25" x2="16" y2="29" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="3" y1="16" x2="7" y2="16" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="25" y1="16" x2="29" y2="16" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>);

}

// ------- Header -------
function Header({ onSignOut }) {
  const { store } = useStore();
  const now = useClock(1000);

  const Stat = ({ label, value, color, mono = true }) =>
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
      <span style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 500 }}>{label}</span>
      <span className={mono ? 'mono' : ''} style={{ fontSize: 14, color: color || 'var(--ink)', fontWeight: 500, letterSpacing: '-0.01em' }}>{value}</span>
    </div>;


  const pnl = store.pnlToday;
  const pnlColor = pnl >= 0 ? 'var(--pos)' : 'var(--neg)';

  return (
    <header className="header-glass" style={{
      position: 'sticky', top: 0, zIndex: 30,
      padding: '12px 24px',
      display: 'flex', alignItems: 'center', gap: 24
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Logo size={26} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.1 }}>Oracle Trader</span>
          <span style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '.06em' }}>v2.14 · prod</span>
        </div>
      </div>

      <div style={{ height: 30, width: 1, background: 'var(--line)' }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 28, flex: 1, overflow: 'hidden', paddingTop: 2 }}>
        <Stat
          label="Bankroll"
          value={<AnimatedNumber value={store.bankroll} format={(v) => fmtMoney(v, 0)} flashOnChange />} />
        
        <Stat
          label="P&L Today"
          value={<span style={{ whiteSpace: 'nowrap' }}><span style={{ color: pnlColor }}><AnimatedNumber value={pnl} format={(v) => (v >= 0 ? '+' : '−') + fmtMoney(Math.abs(v), 0).replace('-', '')} flashOnChange /></span> <span style={{ color: 'var(--ink-4)', fontSize: 11 }}>{fmtPct(pnl / (store.bankroll - pnl) * 100, 2)}</span></span>} />
        
        <Stat
          label="Open Positions"
          value={<span style={{ whiteSpace: 'nowrap' }}>{store.openPositions.length}<span style={{ color: 'var(--ink-4)', fontSize: 11, marginLeft: 6 }}>· {fmtMoney(store.openPositions.reduce((s, p) => s + p.size * p.price, 0), 0)} exp.</span></span>} />
        
        <Stat
          label="Open P&L"
          value={<span style={{ color: (store.openPnL || 0) >= 0 ? 'var(--pos)' : 'var(--neg)' }}><AnimatedNumber value={store.openPnL || 0} format={(v) => (v >= 0 ? '+' : '−') + fmtMoney(Math.abs(v), 2).replace('-', '')} flashOnChange /></span>} />
        

        <div style={{ flex: 1 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <span className="dot" style={{ background: 'var(--pos)', color: 'var(--pos)' }} />
          <span className="mono" style={{ fontSize: 12, color: 'var(--ink-2)' }}>{fmtTime(now)}</span>
          <span style={{ fontSize: 10, color: 'var(--ink-4)', marginLeft: 2 }}>NYC</span>
        </div>

        <button onClick={onSignOut} className="btn btn-sm" style={{ background: 'transparent', border: '1px solid var(--line)', marginTop: 6 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M21 12H4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Sign out
        </button>
      </div>
    </header>);

}

// ------- TabBar -------
function TabBar({ active, onChange }) {
  const tabRefs = useRef({});
  const containerRef = useRef(null);

  // scroll active into view
  useEffect(() => {
    const el = tabRefs.current[active];
    if (el && containerRef.current) {
      const r = el.getBoundingClientRect();
      const cr = containerRef.current.getBoundingClientRect();
      if (r.left < cr.left + 40 || r.right > cr.right - 40) {
        el.scrollIntoView ? null : null;
        // Use container scrollLeft instead of scrollIntoView (per instructions)
        const offset = el.offsetLeft - containerRef.current.offsetLeft - cr.width / 2 + r.width / 2;
        containerRef.current.scrollTo({ left: offset, behavior: 'smooth' });
      }
    }
  }, [active]);

  return (
    <div style={{ position: 'sticky', top: 60, zIndex: 20, background: 'rgba(244,245,247,.85)', backdropFilter: 'blur(8px)', borderBottom: '1px solid var(--line)' }}>
      <div style={{ position: 'relative', maxWidth: 1600, margin: '0 auto', padding: '12px 24px' }}>
        <div className="tab-fade-l" />
        <div className="tab-fade-r" />
        <div ref={containerRef} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          overflowX: 'auto', scrollbarWidth: 'none',
          paddingBottom: 2
        }}>
          <style>{`div::-webkit-scrollbar { display: none; }`}</style>
          {TABS.map((tab) => {
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                ref={(el) => tabRefs.current[tab.key] = el}
                className={"tab-pill " + (isActive ? 'active' : '')}
                onClick={() => onChange(tab.key)}
                style={{
                  background: isActive ? tab.colorHex : undefined,
                  color: isActive ? 'white' : undefined
                }}>
                
                <span style={{ color: isActive ? 'rgba(255,255,255,.85)' : tab.colorHex, fontSize: 12 }}>{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="kbd">{tab.kbd}</span>
              </button>);

          })}
        </div>
      </div>
    </div>);

}

Object.assign(window, { Login, Header, TabBar, Logo });