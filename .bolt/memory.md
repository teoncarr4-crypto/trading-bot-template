# Project memory

## Product intent & audience

- Project: TapEx — a crypto/derivatives trading workspace built on the `teoncarr4-crypto/trading-bot-template` repo.
- Audience: Deriv synthetic-index traders (volatility indices) who want digit-based statistical analysis and, eventually, automated trading modules.
- Core shipped feature: **Digit Analyzer** workspace — real-time last-digit statistical analysis of Deriv volatility indices.
- **Current phase: feature development paused.** Active priority is auditing and recreating the DBTraders global navigation (reference: dbtraders.com) as a shared, modular component.

## Brand personality & voice

- "DBTraders style" navigation is the visual/structural benchmark — user wants a faithful recreation of it, *not* a generic dashboard-inspired nav.
- Honest, non-hype voice: confidence panels explicitly state stats are observations of past ticks, not predictions.

## Visual design & UX direction

- Target: a single horizontal top-level global navigation bar, DBTraders-style, with working dropdowns/workspace switching (not just visually clickable).
- Digit heatmap: cards 0–9 with cool→hot color intensity, count, percentage, automatic HOT/COLD badges on extremes.
- Panels for Over/Under, Even/Odd (with imbalance), Matches/Differs, frequency stats, and confidence; controls Start/Stop/Pause/Resume/Reset; configurable analysis window (50–1000 ticks).
- Recent tick history (last 30 ticks) + last-digit sequence strip; market selector for ten Deriv volatility indices with live connection status.
- Reference evidence (from video walkthroughs only; site itself was unreachable — fetches blocked, exact labels/order/dropdowns unverified): nav areas roughly in order — Manual, Free Bots, Premium Bots, Auto Trader, Analysis Tool, SpeedBots, AI Software, Bulk Trader. Digit Analyzer maps to "Analysis Tool."
- Current TapEx bar is a flat scrollable tab strip; missing Manual and Free/Premium Bots items; order doesn't match the reference sequence.
- Per walkthroughs, the market selector appears to live inside the analysis tool, not the global nav (unverified).

## Decisions, constraints & rationale

- Navigation work constraints (user-mandated): keep TapEx branding; make nav independent of Deriv auth and WebSocket init so it renders in Bolt preview while disconnected; Digit Analyzer becomes a workspace/module within the nav; do not invent new tabs, redesign, or build more modules yet.
- Awaiting user decision: implement best-evidence nav now (option 1) vs. wait for user-provided screenshots/label list for exact replication (option 2). Report of findings and the two options was delivered; no code changed yet.
- Engine is an independent module: tick collection, digit extraction (per-symbol real pip size), frequency math, stats, and UI cleanly separated.
- Reuses the existing shared Deriv WebSocket — no duplicate sockets; history seeded from real `ticks_history`; `forget` cleanup on stop/leaving workspace.
- Pre-existing `src/modules/` structure (incl. `config/icon-registry.ts`) exists; `icon-registry.ts` has type errors under strict scoped configs but is pre-existing and excluded from scoped checks.
- Preserve untouched: Deriv OAuth, API, stores, DBot route/dashboard, Bot Builder, Charts, Tutorials, account switching.
- Verification approach: scoped type-check on new files + full production build (build passed). Live tick streaming not visually verifiable in this environment (no browser).

## Open questions & assumptions

- **Blocking:** exact DBTraders nav labels, order, dropdown contents, hover behavior, and global-vs-per-workspace control placement are unverified — user to choose option 1 (approximate now) or 2 (provide reference material).
- Unverified at runtime: live tick streaming, heatmap updates, subscription cleanup in a real browser.
- Placeholder modules (designs undefined): SpeedBot, Bulk Trader, Automated Digit Trading, Strategy Scanner, Advanced Charts, AI Trading Assistant, Risk Management; plus nav placeholders for Manual and Free/Premium Bots.
- Assumption: shared WebSocket architecture supports concurrent module subscriptions without Deriv rate-limit issues.
- No `.bolt/prompt` present; no explicit user preferences recorded beyond "continue without redoing completed work" and the current navigation directive.