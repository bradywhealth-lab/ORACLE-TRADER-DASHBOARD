// ============================================================
// App entry — Login → Dashboard with tab routing & shortcuts
// ============================================================

function App() {
  const [t, setTweak] = useTweaks(window.TWEAK_DEFAULTS);
  const [unlocked, setUnlocked] = useState(false);
  const [active, setActive] = useState('trade');
  const [hint, setHint] = useState(true);

  // Keyboard shortcuts: 1..9, 0, -, = for tabs
  useEffect(() => {
    if (!unlocked) return;
    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
      const tab = TABS.find(t => t.kbd === e.key);
      if (tab) { setActive(tab.key); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [unlocked]);

  useEffect(() => {
    if (unlocked) {
      const hideAfter = setTimeout(() => setHint(false), 6500);
      return () => clearTimeout(hideAfter);
    }
  }, [unlocked]);

  const tickMs = PULSE_MS[t.pulse] || 1100;

  return (
    <>
      <TweakStyles mood={t.mood} pulse={t.pulse} surface={t.surface} />
      <StoreProvider tickMs={tickMs}>
        {!unlocked && <Login onUnlock={() => setUnlocked(true)}/>}
        <div style={{ position:'relative', zIndex: 1 }}>
          <Header onSignOut={() => setUnlocked(false)}/>
          <TabBar active={active} onChange={setActive}/>
          <TabRouter active={active}/>
          {unlocked && hint && (
            <div className="fade-in" style={{
              position:'fixed', bottom: 20, left: 20, zIndex: 30,
              background:'#0a0a0c', color:'white',
              padding:'8px 14px', borderRadius: 999,
              fontSize: 12, display:'flex', alignItems:'center', gap: 10,
              boxShadow:'var(--shadow-lg)'
            }}>
              <span style={{ opacity: .65 }}>Tip</span>
              <span>Press <span className="mono" style={{ background:'rgba(255,255,255,.14)', padding:'1px 6px', borderRadius: 4 }}>1–0</span> to switch tabs</span>
              <button onClick={() => setHint(false)} style={{ background:'none', border:'none', color:'rgba(255,255,255,.6)', cursor:'pointer', fontSize: 14, padding: 0, marginLeft: 4 }}>×</button>
            </div>
          )}
        </div>
        <OracleTweaks t={t} setTweak={setTweak} />
      </StoreProvider>
    </>
  );
}

function TabRouter({ active }) {
  switch (active) {
    case 'trade':     return <TabTrade/>;
    case 'weather':   return <TabWeather/>;
    case 'crypto':    return <TabCrypto/>;
    case 'signals':   return <TabSignals/>;
    case 'pnl':       return <TabPnL/>;
    case 'arb':       return <TabArb/>;
    case 'orderbook': return <TabOrderBook/>;
    case 'risk':      return <TabRisk/>;
    case 'analytics': return <TabAnalytics/>;
    case 'alerts':    return <TabAlerts/>;
    case 'sports':    return <TabSports/>;
    case 'system':    return <TabSystem/>;
    default:          return <TabTrade/>;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);
