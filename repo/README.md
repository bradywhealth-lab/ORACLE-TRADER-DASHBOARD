# Oracle Trader Dashboard

Hi-fi prototype of an algorithmic prediction-market trading dashboard.

A single-page app covering a full operator workflow — login → 12 dashboard tabs
for monitoring positions across Kalshi & Polymarket, surfacing arbitrage
opportunities, running risk checks, and watching the underlying daemons.

## Run locally

It's static HTML + inline-Babel JSX. No build step.

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` directly in a browser (some browsers block local
`<script src>` from `file://` — if that happens, use the server).

## Files

```
index.html          entry — CSS tokens, TWEAK_DEFAULTS, script loader
lib.jsx             formatters, hooks, StoreProvider (live tick), charts
shell.jsx           Login, Logo, Header, TabBar
tabs-a.jsx          Trade, Signals, P&L, OrderBook, Sports, System
tabs-b.jsx          Risk, Arb, Analytics, Alerts, Weather, Crypto
tweaks.jsx          Mood / Pulse / Surface visual variants
tweaks-panel.jsx    generic Tweaks panel shell (prototype-only)
app.jsx             App entry, keyboard shortcuts, tab router
screenshots/        reference renders (login, trade, etc.)
HANDOFF.md          full design spec — read first
```

## For Claude Code

→ **Start with [`HANDOFF.md`](./HANDOFF.md)**. It's a complete design spec:
all design tokens (colors, type, spacing, shadows), every screen described
component-by-component, interactions, state shape, and implementation notes.

The HTML/JSX in this repo is a **design reference**, not production code.
The task is to recreate the design in your target stack (React + TS, Next.js,
SwiftUI, etc.) using its established component library and data layer.

## Visual direction

The prototype includes a Tweaks panel exposing 27 visual combinations
(3 Moods × 3 Pulses × 3 Surfaces). The chosen direction is persisted in the
`TWEAK_DEFAULTS` block at the top of `index.html`. Current pick:

```js
{ "mood": "cream", "pulse": "live", "surface": "flat" }
```

The corresponding CSS override blocks in `tweaks.jsx` are the spec for that
direction — bake them into your theme. You do **not** need to ship the
Tweaks runtime to production.
