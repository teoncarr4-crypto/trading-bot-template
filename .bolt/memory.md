# Project memory

## Product intent & audience

- Project: TapEx — a crypto/derivatives trading workspace built on the `teoncarr4-crypto/trading-bot-template` repo.
- Audience: Deriv synthetic-index traders (volatility indices) who want digit-based statistical analysis and, eventually, automated trading modules.
- Core shipped feature: **Digit Analyzer** workspace — real-time last-digit statistical analysis of Deriv volatility indices.
- Current phase: global application shell matches a user-provided DBTraders screenshot; Digit Analyzer live under "Analysis Tool"; other workspaces are disabled placeholders. Header account control now implemented as an interactive dropdown.

## Brand personality & voice

- TapEx branding only (never DBTraders branding); screenshot used as structural benchmark only.
- Honest, non-hype voice: stats panels state they show past ticks, not predictions; disabled features visibly marked "soon"; account UI never fabricates data.

## Visual design & UX direction

- **Shared global shell**, dark navy trading theme (slate-950/900 surfaces, green accent).
- **Utility row:** TapEx logo (links home), Reports control (login-gated, routes to DBot reports), right-aligned account dropdown.
- **Main nav row (9 items, screenshot order):** Dashboard, Bot Builder, Free Bots, Pro Scanner, Strategy Pro, Speedbot, AI Software, Auto Trader, Analysis Tool. Only Analysis Tool (Digit Analyzer) and Bot Builder (`/dbot`) are live; others are "soon" placeholders.
- **Account dropdown pattern (implemented):** compact trigger showing selected account currency + downward chevron (no permanently visible account panel). Click opens a panel beneath the trigger with: Real/Demo tabs filtering account types, list of available Deriv accounts (login ID, currency, live balance) from real store data, tap-to-switch with selected/disabled styling, Log out at bottom. Closes on outside click or Escape. Disconnected state: "Connect Deriv Account" button (existing OAuth), dashboard renders unblocked.
- **Bottom execution bar** (Analysis Tool): Start/Stop/Pause/Reset plus market/window selects.
- Analyzer UI: digit heatmap cards 0–9 (cool→hot intensity, counts, %, HOT/COLD badges); Over/Under, Even/Odd, Matches/Differs, frequency/confidence panels; last-30-tick history; ten volatility indices with live status; window 50–1000 ticks.

## Decisions, constraints & rationale

- Shell mandate (user): one shared shell for all workspaces; nav per screenshot order; renders without auth/WebSocket; keep blue/dark aesthetic; "Dashboard" used for the unreadable nav item; don't invent dropdown contents; don't rebuild engines or add modules.
- Account dropdown (user): must match DBTraders interaction; switch accounts via existing Deriv account/store functionality only; no fabricated account data; preserve open/close behavior; panel positioned beneath the trigger.
- Reuse-first: Digit Analyzer engine/feed/store and `AnalyzerControls` reused; `BrandLogo`, `useApiBase`, `generateOAuthURL`, `useLogout` reused; `tapex-modules.ts` registry in the 9-item order. Old topbar file replaced by the new shell topbar with dropdown styles.
- Engine is an independent module: tick collection, pip-size digit extraction, frequency math, stats, UI cleanly separated; shared Deriv WebSocket (no duplicate sockets); history seeded from real `ticks_history`; `forget` cleanup on stop/leave.
- Pre-existing `src/modules/` structure retained; `config/icon-registry.ts` has pre-existing strict-mode type errors, excluded from scoped checks.
- Preserve untouched: Deriv OAuth, API, stores, DBot route/dashboard, Bot Builder, Charts, Tutorials.
- Verification: scoped type-check on changed files + full production build (passed). Live rendering/streaming not visually verifiable here (no browser).

## Open questions & assumptions

- **Unconfirmed:** "Dashboard" label for the unreadable screenshot item.
- Unverified at runtime: live tick streaming, heatmap updates, subscription cleanup, account dropdown interactions in a real browser (tab switching, Real/Demo filter, balance updates, outside-click/Escape close).
- Placeholder workspaces awaiting definition: Dashboard, Free Bots, Pro Scanner, Strategy Pro, Speedbot, AI Software, Auto Trader; Reports behavior when logged out; bottom execution bar for future workspaces.
- Assumption: shared WebSocket supports concurrent module subscriptions without Deriv rate-limit issues.
- Assumption: English-only interface; tab labels and empty-state strings ("No real accounts available") rendered as written.