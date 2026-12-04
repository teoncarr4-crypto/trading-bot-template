# Project memory

## Product intent & audience

- Project: TapEx — a crypto/derivatives trading workspace built on the `teoncarr4-crypto/trading-bot-template` repo.
- Audience: Deriv synthetic-index traders (volatility indices) who want digit-based statistical analysis and, eventually, automated trading modules.
- Core shipped feature: **Digit Analyzer** workspace — real-time last-digit statistical analysis of Deriv volatility indices.

## Brand personality & voice

- "DBTraders style" module bar referenced as the visual/structural benchmark; trading-tool aesthetic, data-dense but organized.
- Honest, non-hype voice: confidence panels explicitly state stats are observations of past ticks, not predictions.

## Visual design & UX direction

- Global header with a "Digit Analyzer" button; SPA-style navigation (no page reloads).
- Top module bar listing modules; live module shows as active, others show "coming soon" placeholders.
- Digit heatmap: cards 0–9 with cool→hot color intensity, count, percentage, automatic HOT/COLD badges on extremes.
- Panels for Over/Under, Even/Odd (with imbalance), Matches/Differs, frequency stats (sample size, std dev, hottest/coldest), and confidence.
- Controls: Start / Stop / Pause / Resume / Reset; configurable analysis window (50/100/250/500/1000 ticks).
- Recent tick history: last 30 ticks with time, quote, extracted digit; plus last-digit sequence strip.
- Market selector dropdown for ten Deriv volatility indices (1s + standard) with live connection status (Disconnected / Connecting / Live / Error).

## Decisions, constraints & rationale

- Engine is an independent module: tick collection, digit extraction (per-symbol real pip size), frequency math, stats, and UI are cleanly separated.
- Reuses the existing shared Deriv WebSocket — no duplicate sockets. History seeded from real `ticks_history` data; random numbers never used.
- Subscriptions cleaned up via `forget` on stop and on leaving the workspace.
- Pre-existing `src/modules/` structure (incl. `config/icon-registry.ts`) exists; `icon-registry.ts` has type errors under strict scoped configs but is pre-existing and excluded from scoped checks.
- Existing features preserved untouched: OAuth, account switching, stores, DBot dashboard, Bot Builder, Charts, Tutorials.
- Verification approach: scoped type-check filtered to new files + full production build (build passed). Live tick streaming not visually verifiable in this environment (no browser).

## Open questions & assumptions

- Unverified at runtime: live tick streaming, heatmap updates, and subscription cleanup in a real browser session.
- Upcoming modules are placeholders: SpeedBot, Bulk Trader, Automated Digit Trading, Strategy Scanner, Advanced Charts, AI Trading Assistant, Risk Management — designs not yet defined.
- Assumption: shared WebSocket architecture supports concurrent module subscriptions without rate-limit issues from Deriv.
- No `.bolt/prompt` present; no explicit user preferences recorded yet beyond "continue without redoing completed work."