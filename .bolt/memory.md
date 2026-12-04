# Project memory

## Product intent & audience

- Project: TapEx — a crypto/derivatives trading workspace built on the `teoncarr4-crypto/trading-bot-template` repo.
- Audience: Deriv synthetic-index traders (volatility indices) who want digit-based statistical analysis and, eventually, automated trading modules.
- Core shipped feature: **Digit Analyzer** workspace — real-time last-digit statistical analysis of Deriv volatility indices.
- Current phase: global application shell rebuilt to match a user-provided DBTraders screenshot; Digit Analyzer is live under "Analysis Tool"; all other workspaces are placeholders.

## Brand personality & voice

- TapEx branding only (never DBTraders branding), with the screenshot's structure as the structural benchmark.
- Honest, non-hype voice: stats panels state they are observations of past ticks, not predictions; disabled features are visibly marked "soon" rather than faked as working.

## Visual design & UX direction

- **Shared global shell** (replaced the old TapExWorkspace), dark navy trading theme (slate-950/900 surfaces, green accent), applied consistently across shell and analyzer panels.
- **Upper utility row:** TapEx logo (links home), Reports control (gated on login, routes to DBot reports area), account controls right-aligned.
- **Main horizontal nav row (exact screenshot order, 9 items):** Dashboard, Bot Builder, Free Bots, Pro Scanner, Strategy Pro, Speedbot, AI Software, Auto Trader, Analysis Tool. Only Analysis Tool (Digit Analyzer) and Bot Builder (routes to existing `/dbot`) are live; the other seven are disabled "soon" placeholders.
- **Right-side account controls:** when connected — account ID, currency, Real/Demo selector (only from real account data), Log out; when disconnected — "Connect Deriv Account" via existing OAuth. No fake dropdowns.
- **Persistent bottom execution bar** for the Analysis Tool workspace: Start/Stop/Pause/Reset plus market/window selects serve as the Run/execution controls.
- Analyzer UI: digit heatmap cards 0–9 with cool→hot intensity, counts, percentages, auto HOT/COLD badges; Over/Under, Even/Odd (imbalance), Matches/Differs, frequency/confidence panels; last-30-tick history and digit sequence strip; ten Deriv volatility indices with live connection status; analysis window 50–1000 ticks.

## Decisions, constraints & rationale

- Shell mandate (user): one shared shell for all workspaces; horizontal nav per screenshot order; renders without auth or WebSocket (no global init gating); keep blue/dark aesthetic; don't invent the unreadable nav item — "Dashboard" used as the standard first item, pending confirmation; don't invent dropdown contents; don't rebuild engines or add modules.
- Reuse-first implementation: Digit Analyzer page/engine/feed/store and `AnalyzerControls` reused as-is; `BrandLogo`, `useApiBase` (account state), `generateOAuthURL`, `useLogout` reused; `tapex-modules.ts` registry restructured to the 9-item screenshot order.
- Engine is an independent module: tick collection, per-symbol pip-size digit extraction, frequency math, stats, UI cleanly separated; reuses the shared Deriv WebSocket (no duplicate sockets); history seeded from real `ticks_history`; `forget` cleanup on stop/leaving workspace.
- Pre-existing `src/modules/` structure retained; `config/icon-registry.ts` has strict-mode type errors but is pre-existing and excluded from scoped checks.
- Preserve untouched: Deriv OAuth, API, stores, DBot route/dashboard, Bot Builder, Charts, Tutorials, account switching.
- Verification: scoped type-check on new files + full production build (both passed). Live rendering/streaming not visually verifiable in this environment (no browser).

## Open questions & assumptions

- **Unconfirmed:** "Dashboard" label used for the unreadable screenshot item — user to correct if it reads differently.
- Unverified at runtime: live tick streaming, heatmap updates, subscription cleanup, Real/Demo switching in a real browser.
- Placeholder workspaces awaiting definition: Dashboard, Free Bots, Pro Scanner, Strategy Pro, Speedbot, AI Software, Auto Trader (all disabled "soon"); Reports behavior when logged out; bottom execution bar for future workspaces.
- Assumption: shared WebSocket architecture supports concurrent module subscriptions without Deriv rate-limit issues.