# Handoff: Oracle Trader Dashboard

## Overview
**Oracle Trader** is a hi‑fi prototype of an algorithmic prediction‑market trading
dashboard. It covers a full operator workflow — from login through 12 dashboard
tabs — for monitoring positions across Kalshi & Polymarket, surfacing arbitrage
opportunities, running risk checks, and watching the underlying daemons.

The single‑page app is organized as:

1. **Login overlay** — passphrase gate with animated background and floating
   ticker cards.
2. **Sticky header** — logo, live bankroll / P&L / open positions / open P&L,
   wall clock, sign‑out.
3. **Tab bar** — 12 colored pill tabs with keyboard shortcuts (`1`…`9`, `0`,
   `-`, `=`).
4. **Tab body** — one of 12 dense, real‑time views (Trade, Weather, Crypto,
   Signals, P&L, Arb, Order Book, Risk, Analytics, Alerts, Sports, System).

A global ticking store (`StoreProvider`) drives ~1 Hz updates across the whole
app — bankroll drifts, position prices bump, the equity curve appends, the order
book micro‑shuffles, new alerts pop in periodically.

## About the Design Files
**The files in this bundle are design references created in HTML/JSX.** They are
prototypes that show the intended look, layout, and live‑feeling behavior — not
production code to copy verbatim. The JSX uses inline‑Babel and a hand‑rolled
mock data store; in a real codebase you would replace those with your stack's
component primitives, real API/websocket data, and a typed store.

**Your task is to recreate these designs in the target codebase's existing
environment** (React + Vite, Next.js, SwiftUI, etc.) using its established
component library, routing, and data layer. If no environment exists yet,
choose the most appropriate framework for the project — React + TypeScript is
the closest fit given the JSX origin.

## Fidelity
**High‑fidelity (hifi).** Every color, type ramp, spacing token, radius, shadow,
icon, and micro‑animation in the prototype is intentional. Reproduce pixel‑for‑
pixel where possible. The live‑data ticking is part of the design — implement
equivalent behavior with your real data feed (or a mocked one in development).

---

## Design Tokens

### Colors
All defined as CSS custom properties on `:root` in `index.html`.

**Neutrals**
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#f4f5f7` | App background |
| `--bg-elev` | `#fbfbfc` | Input fields, elevated inset surfaces |
| `--card` | `#ffffff` | Card surface |
| `--line` | `#ececef` | Default hairline / borders |
| `--line-strong` | `#dcdde2` | Hover border |
| `--ink` | `#0a0a0c` | Primary text, primary button bg |
| `--ink-2` | `#3c3f47` | Secondary text |
| `--ink-3` | `#767882` | Tertiary text, labels |
| `--ink-4` | `#a4a6ad` | Quaternary / placeholder text |

**Semantic / status**
| Token | Hex | Use |
|---|---|---|
| `--pos` | `#109757` | Positive P&L, up ticks, online dots |
| `--neg` | `#d8443c` | Negative P&L, down ticks, errors |
| `--warn` | `#c97b1a` | Warnings |

**Tab accents** (each tab pill uses its own hex when active)
| Tab | Token | Hex |
|---|---|---|
| Trade | `--blue` | `#2563eb` |
| Weather | `--cyan` | `#0891b2` |
| Crypto | `--purple` | `#7c3aed` |
| Signals | `--emerald` | `#059669` |
| P&L | `--green` | `#16a34a` |
| Arb | `--amber` | `#d97706` |
| Order Book | `--orange` | `#ea580c` |
| Risk | `--red` | `#dc2626` |
| Analytics | `--sky` | `#0284c7` |
| Alerts | `--violet` | `#7c3aed` |
| Sports | `--gray` | `#52525b` |
| System | `--slate` | `#334155` |

**Background grain** (fixed, behind everything, `body::before`)
Three layered radial gradients at low opacity:
- blue `rgba(37,99,235,.06)` at 15% −10%
- purple `rgba(124,58,237,.05)` at 100% 0%
- green `rgba(16,151,87,.04)` at 80% 100%

### Typography
Three Google Fonts. Load via Google Fonts CSS.
- **Sans:** `Geist`, weights 300/400/500/600/700. Used for all UI text.
- **Mono:** `Geist Mono`, weights 400/500/600. Used for every numeric value,
  ticker symbols, timestamps, IDs, log lines, kbd hints. **All numbers are
  mono and `font-variant-numeric: tabular-nums`** — this is critical for the
  "trading terminal" feel.
- **Serif:** `Instrument Serif`, italic. Used sparingly for accent words
  (e.g. the italic "*trader*" on the login screen).

Base body: `14px / 1.45`. Letter‑spacing `-0.01em` to `-0.02em` on larger
headings/numbers. Labels are `10–11px`, `text-transform: uppercase`,
`letter-spacing: .06–.08em`, `font-weight: 500`, color `--ink-3`.

### Spacing & radii
- Page padding: `24px` horizontal.
- Card padding: `16px` standard, `20px` for hero cards.
- Internal gaps between rows: `8–12px`. Between major sections: `16–24px`.
- `--radius`: `14px` (cards)
- `--radius-sm`: `10px` (inputs, buttons, small chips)
- `--radius-lg`: `18px` (the login card uses `20px`)
- Tab pills: `999px` (fully rounded).
- Tag chips: `6px`.

### Shadows
- `--shadow-sm`: `0 1px 2px rgba(15,17,21,.04), 0 0 0 1px rgba(15,17,21,.04)`
- `--shadow-md`: `0 1px 2px rgba(15,17,21,.04), 0 8px 28px -12px rgba(15,17,21,.18), 0 0 0 1px rgba(15,17,21,.05)`
- `--shadow-lg`: `0 30px 60px -24px rgba(15,17,21,.30), 0 8px 24px -12px rgba(15,17,21,.18), 0 0 0 1px rgba(15,17,21,.06)`

### Motion
- All hover transitions: `.15s–.18s ease` on `transform`, `box-shadow`,
  `border-color`.
- Card hover: lift by `translateY(-1px)` and bump from `--shadow-sm` to
  `--shadow-md`.
- Tab pill hover: `translateY(-1px)`, ink darkens, border strengthens.
- Number flicker on update: keyframes `tickUp` / `tickDown` flash the value
  green or red for `.9s`.
- "Online" dots: 2s `ping` ring expansion at `.6 → 0` opacity.
- Card enter: `fade-in` (.35s) and `pop-in` (.25s with overshoot).
- Skeletons: `shimmer` gradient sweep, 1.6s linear infinite.

---

## Screens / Views

### 0. Login (`Login` in `shell.jsx`)
- **Background:** dotted SVG grid pattern (48px) with a centered white radial
  gradient mask, plus 6 floating ticker cards (DEM·2024, BTC·100K, FED·CUT,
  CHIEFS·SB, CPI·3.2, OPENAI·IPO) drifting on individual sine animations at
  `opacity .55`.
- **Card:** 420px wide, centered, `border-radius: 20px`, `--shadow-lg`, 36px
  padding.
- **Layout:** logo + "Oracle Trader / v2.14 · prod" header → heading "Welcome
  back, *trader*." (serif italic on the word *trader*) → subtitle → uppercase
  "Passphrase" label → password input (mono, letter‑spaced, lock icon prefix at
  14px) → primary CTA "Enter Dashboard" with arrow → footer hairline with green
  pulse dot + "ORACLE · TRADER online" and a mono fingerprint.
- **Behavior:** empty submit shakes the card (`shake` keyframes). Any non‑empty
  passphrase + 700ms fake auth → unlocks.
- **Footer:** centered mono caption "encrypted at rest · session is sandboxed ·
  trades are mocked".

### 1. Header (`Header` in `shell.jsx`, sticky, ~60px tall)
Glass surface: `rgba(255,255,255,.78)` + `backdrop-filter: saturate(180%) blur(14px)`,
1px bottom hairline. Left → right:
- Logo (28px gradient‑filled rounded square with white reticle/crosshair).
- Wordmark "Oracle Trader" / "v2.14 · prod".
- Vertical hairline divider.
- Four `Stat` columns, each: uppercase 10px label + 14px mono value.
  - **Bankroll** — animated dollars, no decimals.
  - **P&L Today** — colored (`--pos`/`--neg`), with secondary % in `--ink-4`.
  - **Open Positions** — count + secondary "$X exposure".
  - **Open P&L** — colored animated dollars.
- Flex spacer.
- Live clock (mono, "HH:MM:SS" + "NYC" tag) with pulsing green dot.
- "Sign out" button (icon + label).

### 2. Tab Bar (`TabBar` in `shell.jsx`, sticky below header)
- Horizontal scrolling row of 12 pills, `gap: 8px`, centered in a `max-width:
  1600px` container with 24px horizontal padding.
- Each pill: rounded `999px`, 8/14 padding, 13px/500 label, leading colored
  icon at 12px, trailing kbd hint in mono with translucent bg.
- Inactive: white bg, `--line` border, `--ink-2` text. Hover lifts.
- Active: pill bg = the tab's hex color, white text, no border, soft colored
  glow (`box-shadow: 0 6px 16px -8px currentColor`).
- Both ends fade to bg via `.tab-fade-l/.tab-fade-r` linear gradients.
- The active pill auto‑scrolls into view via `container.scrollTo`
  (don't use `scrollIntoView` — it can disturb the page).

### 3. Trade (`TabTrade`, tab key `trade`, accent `#2563eb`)
Three‑column dense terminal layout, plus stats above and recent trades below.
See `tabs-a.jsx`. Includes a market list (left), an active market detail with
sparkline + bid/ask ladder (center), and an order entry panel (right) with
side toggle, price/size inputs, computed cost, and a primary submit that
pushes a toast on success.

### 4. Weather (`TabWeather`, key `weather`, accent `#0891b2`)
Grid of city cards keyed to NFL/MLB markets — temp (big), condition icon,
humidity, and "relevance" score (how strongly the weather affects a given
market). Each card has the cyan accent rail on the left.

### 5. Crypto (`TabCrypto`, key `crypto`, accent `#7c3aed`)
Grid of 8 crypto cards: symbol & name, live price (mono, 2dp), 24h change
(colored), 40‑point ticking sparkline filled in the coin's brand color.

### 6. Signals (`TabSignals`, accent `#059669`)
Sortable table of scanner output: market, side, current price, **edge %**
(green tag), **score** (0–1 with a horizontal progress bar). Header has a
"refresh" pill that animates and updates the timestamp. Click a row to push
a toast "Signal queued".

### 7. P&L (`TabPnL`, accent `#16a34a`)
- Stat cards: Total trades, Win rate %, Sharpe ratio, Drawdown %.
- Large `AreaChart` of the 90‑day equity curve with pulsing end‑of‑line dot.
- Recent trades table below (time, market, side, price, size, pnl, status).

### 8. Arb (`TabArb`, accent `#d97706`)
Cards for each arbitrage opportunity showing the two venues (Kalshi vs
Polymarket), their prices side‑by‑side with the spread % in an amber tag, and
an "estimated profit" figure. CTA "Execute Pair" pushes a toast.

### 9. Order Book (`TabOrderBook`, accent `#ea580c`)
- Top: current market header (ID, venue, mid price).
- Side‑by‑side bid/ask ladders. Each row: price (mono), size (mono, right‑
  aligned), and a depth bar drawn as an absolutely positioned `.depth-bar`
  whose `width` is scaled to the largest size at that side; orange for asks,
  green for bids, at `opacity .14`.
- Below: recent trades tape (mono, time + price + size, colored by side).

### 10. Risk (`TabRisk`, accent `#dc2626`)
- Stat cards: VaR 95% 1‑day, Max drawdown, Exposure, Kelly utilization %.
- Donut chart breaking exposure by venue and by category.
- Per‑position table: market, size, current price, Kelly %, **utilization**
  bar (green < 80%, amber 80–100%, red > 100%).

### 11. Analytics (`TabAnalytics`, accent `#0284c7`)
- Bar chart of trades per hour over the last 24h (one bar highlighted as
  current hour).
- Win rate by category (small horizontal bars).
- Average edge by market (KPI cards).

### 12. Alerts (`TabAlerts`, accent `#7c3aed`)
Timeline list of system alerts. Each row has a severity dot (`error`/`warning`
/`info` → red/amber/blue), message, and relative time. New alerts animate in
at the top every ~13s.

### 13. Sports — "Ghost trades" (`TabSports`, accent `#52525b`)
List of upcoming sporting events with computed model signals — a 🔥 marker
for high‑confidence picks, score 0–1 bar, edge tag, suggested side.

### 14. System (`TabSystem`, accent `#334155`)
- Daemons block: `oracle` and `trader` cards with status pill, uptime, version.
- "Terminal" block: scrolling log feed on a graph‑paper background (24px grid
  pattern in `.terminal`), color‑coded log levels (`info`, `debug`, `warning`,
  `error`), monospace, new lines append on a timer.

---

## Interactions & Behavior

### Global
- Keyboard shortcuts `1`…`9`, `0`, `-`, `=` switch tabs (skipped while focus
  is inside an input/textarea/select). 6.5s after login, a small "Tip" pill in
  the bottom‑left tells the user about this, then auto‑dismisses.
- Sign‑out returns to the Login overlay.

### Live store (drives all tabs)
A `StoreProvider` runs a `setInterval` at **1100ms**. Each tick:
- Bankroll drifts by `(rand-0.48) * 18`.
- Each open position's price walks by `±0.008`, P&L recomputed off its entry.
- Each signal's price walks by `±0.006`.
- Each crypto coin's price walks by `±0.3%`, sparkline rolls one point.
- Equity curve appends a new "now" point and drops the oldest.
- Every 12th tick: a new alert is prepended (capped at 30).
- Order book sizes jitter by `±80` (floor 50) on every level.
- Daemon uptimes +1.

### Toasts
`pushToast({ msg, color? })` adds a black pill toast in the bottom‑right that
auto‑dismisses after 3.2s with a `toast-in` entrance animation.

### Animated numbers
The `AnimatedNumber` component tweens the displayed value over 600ms with an
ease‑out cubic. With `flashOnChange`, a `tick-up` (green) or `tick-down` (red)
class is applied for 900ms whenever the prop value changes.

---

## State Management

For a real implementation, model the store after `createInitialStore()` in
`lib.jsx`. The shape:

```ts
type Store = {
  bankroll: number;
  bankrollStart: number;
  pnlToday: number;
  pnlAll: number;
  openPnL: number;
  openPositions: Position[];
  winRate: number;
  sharpe: number;
  drawdown: number;
  exposure: number;
  equityCurve: { label: string; v: number }[];
  signals: Signal[];
  tradeHistory: Trade[];
  arbOps: ArbOp[];
  alerts: Alert[];
  weather: WeatherRow[];
  crypto: CryptoRow[];
  ghost: GhostEvent[];
  logsSeed: LogLine[];
  orderBook: { bids: Level[]; asks: Level[]; marketId: string; venue: string };
  daemons: { oracle: DaemonStatus; trader: DaemonStatus };
};
```

In production each of those slices should be backed by real APIs or
websocket subscriptions. The 1100ms ticker is a mock — replace with
incoming push events. Keep the *visual* update cadence: ~1 Hz for prices,
~13 s for new alerts. Faster than 1 Hz starts to feel chaotic; slower and
the dashboard loses its "alive" quality.

---

## Assets

- **Fonts:** all loaded from Google Fonts at runtime. URL is in `index.html`.
- **Icons:** drawn inline as SVG (no icon library). The crosshair logo, lock,
  arrow, sign‑out arrow, and all tab glyphs are emoji or inline SVG.
- **Charts:** all hand‑rolled SVG (`Sparkline`, `AreaChart`, `BarChart`,
  `Doughnut` in `lib.jsx`). Free to swap for `recharts` / `visx` / native
  Canvas in your implementation, but keep the visual treatment:
  - Filled area under line with a vertical gradient `0.22 → 0` opacity.
  - 2px stroke, rounded line caps and joins.
  - Pulsing end‑of‑line dot.
  - Mono axis labels at 10px in `--ink-4`.
  - Dashed grid lines `#eef0f3`, `stroke-dasharray: 2 4`.

---

## Files

The HTML/JSX prototype is split as:

- **`index.html`** — entry point, all CSS custom properties + global styles,
  the `TWEAK_DEFAULTS` block, and the JSX loader tags (React 18.3.1, ReactDOM
  18.3.1, Babel standalone 7.29.0).
- **`lib.jsx`** — formatters, hooks, `StoreProvider` (accepts a `tickMs` prop;
  drives all live data), chart primitives (`Sparkline` / `AreaChart` /
  `BarChart` / `Doughnut`), `AnimatedNumber`, `StatCard`, `Tag`, and the
  `TABS` array (12 tab defs).
- **`shell.jsx`** — `Login` overlay (+ `FloatingTickers`), `Logo`, sticky
  `Header`, sticky `TabBar`.
- **`tabs-a.jsx`** — `TabTrade`, `TabSignals`, `TabPnL`, `TabOrderBook`,
  `TabSports`, `TabSystem`.
- **`tabs-b.jsx`** — `TabRisk`, `TabArb`, `TabAnalytics`, `TabAlerts`,
  `TabWeather`, `TabCrypto`.
- **`tweaks.jsx`** — three expressive controls (`Mood` / `Pulse` / `Surface`),
  their CSS overrides, and the panel definition.
- **`tweaks-panel.jsx`** — generic Tweaks shell + form-control primitives
  (`TweaksPanel`, `useTweaks`, `TweakRadio`, etc.). Used only by the prototype
  to expose the three Mood/Pulse/Surface knobs; **does not need to ship to
  production** — once the visual direction is locked in, just hard-code the
  chosen values.
- **`app.jsx`** — top‑level `App` (unlocked/active state, keyboard shortcut
  handler, "Tip" pill, tweaks wiring) and `TabRouter` switch.

### Visual variants (the `Mood / Pulse / Surface` system)

The prototype includes a Tweaks panel that exposes 3 × 3 × 3 = 27 visual
combinations. The user's chosen direction is whatever's persisted in the
`TWEAK_DEFAULTS` block at the top of `index.html` — read that first. Each
control resolves to a single block of CSS overrides defined in `tweaks.jsx`:

- **Mood** (`paper` / `carbon` / `cream`) — swaps the entire palette
  (CSS custom properties under `:root`) plus a handful of class overrides
  for surfaces that hard-code colors (header glass, tab-bar bg, terminal
  background, scrollbars, login grid).
- **Pulse** (`calm` / `live` / `frenetic`) — sets `tickMs` on `StoreProvider`
  (2400 / 1100 / 420 ms) and proportionally retimes the dot-ping, shimmer,
  tick-up/down, and fade-in animations. Frenetic also adds a breathing
  box-shadow on active tab pills.
- **Surface** (`glass` / `flat` / `embossed`) — restyles cards, buttons,
  inputs, tab pills, and the header. Glass = current blurred translucent
  chrome; Flat = 4px corners, 1px borders, no shadows; Embossed = 20px
  corners, deep layered shadows with inset highlights.

**For production:** read the active values from `TWEAK_DEFAULTS`, then bake
exactly those CSS overrides into your theme. The user picked
`cream / live / flat`; the corresponding override blocks in `tweaks.jsx` are
the spec for that direction. You do not need to ship the Tweaks runtime.

Screenshots in `screenshots/` show the login screen and the Trade tab as
reference renders.

## Implementation notes for a real codebase

1. **Replace the inline‑Babel + global `window.*` exports** with proper
   ES modules / TS modules. Each `Object.assign(window, {...})` at the bottom
   of a JSX file is just there to bridge `<script type="text/babel">` scopes.
2. **Type the store** as above and drive it from your real data sources. Keep
   the per‑slice update cadence; the "alive" feeling is part of the design.
3. **Numbers are mono and tabular.** Do not let the system font through for
   any number, ticker, ID, or timestamp.
4. **Hairlines, not heavy borders.** The whole design hangs on `--line`
   (`#ececef`) at 1px. Don't replace it with stronger borders or shadows.
5. **Glass header + glass tab bar.** `backdrop-filter` must work on the
   target — if you support browsers that don't, fall back to an opaque
   surface, not a translucent one (translucent without blur looks broken).
6. **Density is intentional.** 14px body, 16px card padding, 10–11px labels.
   Don't loosen.
7. **Keyboard nav.** Implement the `1..9, 0, -, =` shortcuts and an
   accessible focus ring (already set up via `:focus-visible`).
8. **Reduced motion.** Wrap the ticking + pulse animations in
   `prefers-reduced-motion: reduce` checks (the prototype does not — please
   add this when productionizing).
