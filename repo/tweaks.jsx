// ============================================================
// Tweaks: Mood (palette), Pulse (tempo), Surface (chrome)
// Three expressive controls that reshape the dashboard's feel
// ============================================================

// ---------- MOOD: full palette swap ----------
const MOOD_CSS = {
  paper: ``, // current defaults already in index.html
  carbon: `
    :root {
      --bg: #0b0d12;
      --bg-elev: #14171f;
      --card: #161a24;
      --line: #242a3a;
      --line-strong: #323a51;
      --ink: #f1f3f8;
      --ink-2: #c8ccd6;
      --ink-3: #8a8f9c;
      --ink-4: #5a5f6c;
      --pos: #34d27a;
      --neg: #ff5c52;
      --warn: #f5a524;
      --blue: #4f8bff;
      --cyan: #22b8d6;
      --purple: #a07bff;
      --emerald: #2dd07a;
      --green: #34d27a;
      --amber: #f0a020;
      --orange: #ff7a3d;
      --red: #ff5c52;
      --sky: #38a7ff;
      --violet: #a07bff;
      --gray: #8a8f9c;
      --slate: #94a3b8;
      --shadow-sm: 0 0 0 1px rgba(255,255,255,.04), 0 1px 2px rgba(0,0,0,.4);
      --shadow-md: 0 0 0 1px rgba(255,255,255,.05), 0 10px 30px -12px rgba(0,0,0,.7);
      --shadow-lg: 0 0 0 1px rgba(255,255,255,.06), 0 30px 60px -24px rgba(0,0,0,.85);
    }
    body::before {
      background-image:
        radial-gradient(1200px 700px at 15% -10%, rgba(79,139,255,.10), transparent 55%),
        radial-gradient(900px 600px at 100% 0%, rgba(160,123,255,.09), transparent 60%),
        radial-gradient(800px 500px at 80% 100%, rgba(52,210,122,.06), transparent 60%);
    }
    .header-glass {
      background: rgba(11,13,18,.72) !important;
      border-bottom-color: var(--line) !important;
    }
    /* tabbar sticky uses a hardcoded light bg */
    body [style*="rgba(244,245,247,.85)"] {
      background: rgba(11,13,18,.72) !important;
    }
    .terminal {
      background:
        linear-gradient(0deg, rgba(255,255,255,.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px),
        #0d1018 !important;
      background-size: 24px 24px !important;
      color: #b8d8c0 !important;
    }
    .input, .select { background: var(--bg-elev); border-color: var(--line); color: var(--ink); }
    .input:focus, .select:focus { background: #1a1f2b; }
    .btn { background: var(--card); border-color: var(--line); color: var(--ink); }
    .btn:hover { border-color: var(--line-strong); }
    .btn-primary { background: var(--ink); color: var(--bg); border-color: var(--ink); }
    .btn-primary:hover { background: #ffffff; }
    .toast { background: #f1f3f8; color: #0b0d12; border-color: transparent; }
    ::selection { background: #f0a020; color: #0b0d12; }
    .shimmer {
      background: linear-gradient(90deg, #1a1f2b 0%, #232838 50%, #1a1f2b 100%) !important;
      background-size: 200% 100% !important;
    }
    *::-webkit-scrollbar-thumb { background: #2a3144 !important; border-color: var(--bg) !important; }
    *::-webkit-scrollbar-thumb:hover { background: #3a4360 !important; }
    /* login background grid stays subtle */
    .login-bg path { stroke: #1a1f2b !important; }
    .login-bg rect[fill*="url(#rg)"] { display: none; }
    /* fade gradients at tab bar edges */
    .tab-fade-l { background: linear-gradient(90deg, #0b0d12 20%, transparent) !important; }
    .tab-fade-r { background: linear-gradient(270deg, #0b0d12 20%, transparent) !important; }
  `,
  cream: `
    :root {
      --bg: #f1e7d0;
      --bg-elev: #f9efd7;
      --card: #fcf5e1;
      --line: #e2d4b0;
      --line-strong: #cebd91;
      --ink: #1c1505;
      --ink-2: #483a17;
      --ink-3: #7a6a44;
      --ink-4: #a89776;
      --pos: #0e7a4d;
      --neg: #a8392e;
      --warn: #a1591b;
      --shadow-sm: 0 1px 2px rgba(58,42,12,.06), 0 0 0 1px rgba(58,42,12,.06);
      --shadow-md: 0 1px 2px rgba(58,42,12,.06), 0 8px 28px -12px rgba(58,42,12,.20), 0 0 0 1px rgba(58,42,12,.06);
      --shadow-lg: 0 30px 60px -24px rgba(58,42,12,.32), 0 8px 24px -12px rgba(58,42,12,.20), 0 0 0 1px rgba(58,42,12,.08);
    }
    body::before {
      background-image:
        radial-gradient(1200px 700px at 15% -10%, rgba(168,108,40,.10), transparent 55%),
        radial-gradient(900px 600px at 100% 0%, rgba(140,80,30,.08), transparent 60%),
        radial-gradient(800px 500px at 80% 100%, rgba(60,90,30,.05), transparent 60%);
    }
    .header-glass {
      background: rgba(252,245,225,.78) !important;
      border-bottom-color: var(--line) !important;
    }
    body [style*="rgba(244,245,247,.85)"] {
      background: rgba(241,231,208,.85) !important;
    }
    .terminal {
      background:
        linear-gradient(0deg, rgba(40,28,8,.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(40,28,8,.04) 1px, transparent 1px),
        #f5ecd2 !important;
      background-size: 24px 24px !important;
      color: #483a17 !important;
    }
    .tab-fade-l { background: linear-gradient(90deg, #f1e7d0 20%, transparent) !important; }
    .tab-fade-r { background: linear-gradient(270deg, #f1e7d0 20%, transparent) !important; }
    /* Cream leans editorial — bump serif accents */
    ::selection { background: #1c1505; color: #fcf5e1; }
  `,
};

// ---------- PULSE: tempo ----------
const PULSE_MS = { calm: 2400, live: 1100, frenetic: 420 };
const PULSE_CSS = {
  calm: `
    .dot::after { animation-duration: 3.6s !important; }
    .shimmer { animation-duration: 3s !important; }
    .tick-up, .tick-down { animation-duration: 1.6s !important; }
    .fade-in { animation-duration: .6s !important; }
  `,
  live: ``,
  frenetic: `
    .dot::after { animation-duration: .9s !important; }
    .shimmer { animation-duration: .6s !important; }
    .tick-up, .tick-down { animation-duration: .35s !important; }
    .fade-in { animation-duration: .2s !important; }
    /* Add a subtle pulsing glow to active tab pills */
    .tab-pill.active {
      animation: tweak-pulse 1.4s ease-in-out infinite !important;
    }
    @keyframes tweak-pulse {
      0%, 100% { box-shadow: 0 6px 16px -8px currentColor; }
      50%      { box-shadow: 0 10px 28px -8px currentColor, 0 0 0 2px rgba(255,255,255,.08); }
    }
    /* Tighten the dot itself */
    .dot { box-shadow: 0 0 0 0 currentColor; animation: tweak-dot 1.2s ease-in-out infinite; }
    @keyframes tweak-dot {
      0%, 100% { transform: scale(1); }
      50%      { transform: scale(1.25); }
    }
  `,
};

// ---------- SURFACE: chrome character ----------
const SURFACE_CSS = {
  glass: ``, // default
  flat: `
    :root {
      --radius: 4px;
      --radius-sm: 3px;
      --radius-lg: 6px;
      --shadow-sm: 0 0 0 1px var(--line);
      --shadow-md: 0 0 0 1px var(--line-strong);
      --shadow-lg: 0 0 0 1px var(--line-strong);
    }
    .card { box-shadow: none !important; border-color: var(--line-strong) !important; }
    .card-hover:hover { transform: none !important; box-shadow: 0 0 0 1px var(--ink-2) !important; }
    .tab-pill { border-radius: 4px !important; }
    .tab-pill.active { box-shadow: 0 0 0 1px currentColor !important; }
    .header-glass {
      background: var(--bg) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    body [style*="rgba(244,245,247,.85)"] {
      background: var(--bg) !important;
      backdrop-filter: none !important;
    }
    .input, .select { border-radius: 3px !important; }
    .btn { border-radius: 3px !important; box-shadow: none !important; }
    .btn:hover { transform: none !important; box-shadow: 0 0 0 1px var(--ink) inset !important; }
    .toast { border-radius: 2px !important; box-shadow: 0 0 0 1px rgba(255,255,255,.1) !important; }
    /* Flatten the tag chips too */
    .tag { border-radius: 2px !important; }
  `,
  embossed: `
    :root {
      --radius: 20px;
      --radius-sm: 14px;
      --radius-lg: 26px;
      --shadow-sm: 0 2px 4px rgba(15,17,21,.06), 0 0 0 1px rgba(15,17,21,.04);
      --shadow-md: 0 4px 8px rgba(15,17,21,.08), 0 18px 40px -16px rgba(15,17,21,.30), 0 0 0 1px rgba(15,17,21,.06);
      --shadow-lg: 0 60px 100px -30px rgba(15,17,21,.45), 0 16px 36px -16px rgba(15,17,21,.28), 0 0 0 1px rgba(15,17,21,.08);
    }
    .card {
      box-shadow:
        0 1px 0 rgba(255,255,255,.8) inset,
        0 2px 4px rgba(15,17,21,.06),
        0 18px 40px -22px rgba(15,17,21,.22),
        0 0 0 1px rgba(15,17,21,.05) !important;
    }
    .card-hover:hover {
      transform: translateY(-2px) !important;
      box-shadow:
        0 1px 0 rgba(255,255,255,.9) inset,
        0 6px 14px rgba(15,17,21,.08),
        0 30px 60px -22px rgba(15,17,21,.32),
        0 0 0 1px rgba(15,17,21,.06) !important;
    }
    .tab-pill {
      box-shadow:
        0 1px 0 rgba(255,255,255,.6) inset,
        0 1px 2px rgba(15,17,21,.06),
        0 0 0 1px rgba(15,17,21,.04) !important;
    }
    .tab-pill.active {
      box-shadow:
        0 1px 0 rgba(255,255,255,.25) inset,
        0 10px 22px -8px currentColor,
        0 2px 4px rgba(15,17,21,.18) !important;
    }
    .btn {
      box-shadow:
        0 1px 0 rgba(255,255,255,.65) inset,
        0 1px 2px rgba(15,17,21,.08),
        0 0 0 1px rgba(15,17,21,.04) !important;
    }
    .btn:hover {
      transform: translateY(-2px) !important;
      box-shadow:
        0 1px 0 rgba(255,255,255,.8) inset,
        0 6px 12px rgba(15,17,21,.12),
        0 0 0 1px rgba(15,17,21,.05) !important;
    }
    .btn-primary, .btn-blue, .btn-emerald, .btn-orange {
      box-shadow:
        0 1px 0 rgba(255,255,255,.22) inset,
        0 8px 20px -6px currentColor,
        0 0 0 1px rgba(15,17,21,.12) !important;
    }
  `,
};

// ---------- The injected style element ----------
function TweakStyles({ mood, pulse, surface }) {
  const css =
    (MOOD_CSS[mood] || '') +
    '\n' +
    (PULSE_CSS[pulse] || '') +
    '\n' +
    (SURFACE_CSS[surface] || '');
  return <style data-tweaks="">{css}</style>;
}

// ---------- The panel itself ----------
function OracleTweaks({ t, setTweak }) {
  return (
    <TweaksPanel>
      <TweakSection label="Mood" />
      <TweakRadio
        label="Palette"
        value={t.mood}
        options={['paper', 'carbon', 'cream']}
        onChange={(v) => setTweak('mood', v)}
      />

      <TweakSection label="Pulse" />
      <TweakRadio
        label="Tempo"
        value={t.pulse}
        options={['calm', 'live', 'frenetic']}
        onChange={(v) => setTweak('pulse', v)}
      />

      <TweakSection label="Surface" />
      <TweakRadio
        label="Chrome"
        value={t.surface}
        options={['glass', 'flat', 'embossed']}
        onChange={(v) => setTweak('surface', v)}
      />
    </TweaksPanel>
  );
}

Object.assign(window, { TweakStyles, OracleTweaks, PULSE_MS });
