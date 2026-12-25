# SpendNote 7.8 — AZ / EN

## SpendNote · recurring costs and everyday expenses

[**Launch the demo ↗**](https://turqan522.github.io/SpendNote/) · [Screenshot](preview.jpg)

A low daily spend can hide subscription commitments later in the month. My contribution focuses on turning short expense descriptions into a budget view and tracking recurring payments.

<details>
<summary>Demo walkthrough, architecture and limitations</summary>

![SpendNote · recurring costs and everyday expenses screenshot](preview.jpg)

**Inputs and exploration** · The demo uses guest inputs. Try a small purchase and a recurring expense, then compare recorded spending with upcoming obligations. No customer dataset or measured savings claim is used.

**System architecture** · Short entry → category and amount → expense ledger → subscription timeline → budget summary.

**Results and evaluation** · The overview helps separate amounts spent from scheduled payments. Missing entries and misclassified purchases can distort projections. A next evaluation would compare parsed categories with manually labeled Azerbaijani expense descriptions.

</details>

> Kiçik xərclər, böyük fərq. — Explainable, privacy-first personal budgeting.

Azerbaijani-first personal finance platform: short expense descriptions become structured records, subscriptions are monitored, and month-end budget risk is estimated. Guest budgeting works offline. Hosted email sign-in uses Firebase Authentication.

## Upcoming payments and expense history

![The subscriptions and expense views on a phone using demo data](docs/spendnote-ledger.jpg)

Open **Profile → Subscriptions** or **Profile → Expenses** in the everyday view.

- The calendar counts each subscription’s next scheduled date from today through day 13, inclusive. Select a marked day for that day’s subtotal and entries. Overdue amounts are shown separately. The paid tab uses expenses linked to a subscription period and dated from the first of the current month through today. Logging a payment records an expense after confirmation and advances the due date. SpendNote does not initiate transfers.
- Find a transaction by name, category or exact amount in AZN, including decimal commas. Combine the search with a category and a date range. The seven-day range ends today. Month filters use calendar months. The default list groups results by day and shows subtotals. Largest first sorts across days. The CSV button exports the current results in display order.
- The two illustrations run locally and respect reduced motion. Empty accounts show an entry point to create the first record. Run `python tests/test_ledger.py` to check the calendar, totals, CSV, layout and language switching.

Read the [product comparison in Azerbaijani](docs/BAZAR-AZ.md) for sources and rationale.

## Interactive reports, purchase previews and profile

![Report, Assistant and Profile on a phone with sample data](docs/spendnote-views.jpg)

- **Report** shows the selected period’s total and daily bars. The 7-day and 30-day ranges end today. This month includes all entries dated in the current calendar month, including future entries. Select a category to see the matching transactions and open one for editing. Forecasts and the full calendar retain their monthly scope.
- **Assistant** shows the remaining budget for a proposed purchase. The orb turns turquoise for a positive remaining budget and warm when the purchase leaves zero or a shortfall. Text and exact values remain available with animations off. Previewing a price does not save a purchase.
- **Profile** shows the configured monthly budget beside the wallet illustration. Expenses, subscriptions and alerts remain directly accessible.

All artwork is drawn locally. The illustrations contain no third-party embeds or tracking. Run `python tests/test_visuals.py` for date boundaries, drill-downs, price comparisons, motion, language and responsive display tests.

## Baku waterfront

![Four dashboard examples at different Baku times and budget levels](docs/baku-scenes.jpg)

The skyline follows the Asia/Baku clock. Morning begins at 06:00, daytime at 12:00, sunset at 17:00 and night at 20:00. The sky represents your budget. The app uses no weather service or location permission. The translucent cards follow your light or dark theme. Pause animation under the gear or use your device’s reduced motion preference.

The default alert threshold is 80%. Recorded expenses for the month plus pending subscriptions through month-end determine the scene. The samples above use fictitious budgets. Expand the remaining balance under the progress bar for an explanation.

| With the default alert setting | Scene |
| --- | --- |
| Budget not yet set | Neutral skyline |
| Under 40% | Clear |
| 40% to under 70% | Calm |
| 70% to under 80% | Light clouds |
| 80% to 100% | Overcast |
| Above 100% | Light rain |

With a custom threshold, the first three transitions occur at 50%, 87.5% and 100% of that threshold. Rain begins only when the budget is exceeded. The view does not change any financial records. Run `python tests/test_baku.py` for the clock, budget, motion, localization and layout checks.

## Accounts and storage

On [GitHub Pages](https://turqan522.github.io/SpendNote/), open **Giriş → Qeydiyyat** to create an email account. Open the Firebase verification link, then return to the original tab to check verification or sign in again. A password reset link is available from the login form. Your email and password go directly to Firebase Authentication. Budget data stays in this browser.

For an encrypted offline profile choose **Cihaz profilini aç**. On a standalone file or when configuration cannot load, only this local option is available. Guest data remains separate. Review [authentication and deployment](docs/AUTH_DEPLOYMENT.md) before changing hosts.

## Quick start

Open `index.html` in Chrome or Edge. New profiles start with no transactions. Set your monthly budget (600 AZN is the editable default). Type a short note such as “kofe 4,50”, review the suggested amount and category, then save. Tap a recent transaction to edit it, or a suggestion to repeat it. A new single expense can be undone for seven seconds while the budget is unchanged.

To explore with sample data, choose **Nümunəyə bax / Try a demo** from an untouched guest profile. The five main actions are Home, Report, Add, Assistant and Profile. The gear changes language and appearance. More tools are under Profile or at the foot of the desktop sidebar.

**Can I afford it?** previews a purchase without saving it. The daily amount is the budget less recorded monthly expenses and outstanding subscriptions due by month-end, divided by days remaining including today and rounded down to cents. Savings goals are tracked separately. Mark a subscription paid using its own Pay button. This is a planning estimate based on your entries.

[Azərbaycan bazarı və ilk 30 gün üçün sınaq planı](docs/BAZAR-AZ.md)

Data is saved per browser origin in localStorage. Export a JSON backup before changing origins or clearing browser storage.

### Optional local LLM (Ollama)

Install Ollama separately and download a local model (example: `ollama pull qwen2.5:3b`). Start Ollama, then run `python server.py`. Open `http://127.0.0.1:8765` and select **Lokal LLM ilə əlavə izah** in AI Copilot. The bridge calls Ollama's local `/api/chat` endpoint. Change the model with the `SPENDNOTE_MODEL` environment variable. The default Copilot is deterministic; the optional LLM expands its answer using computed statistics. LLM output may be inaccurate; the separately computed numbers are the reference. The question and selected computed context are sent to the loopback bridge only when opted in. The server is not intended for public hosting. GitHub Pages supports the static version only.

## Neural 7.0 — evidence-grounded financial workspace

Open **AI Copilot → AI Financial Brain**. Neural Brain retrieves ranked evidence from existing local expense, income, subscription, goal, debt, savings, profile and monthly summary records using a BM25-style lexical ranking. It is not an embedding/vector database. Evidence is bounded to six hits and does not represent a complete total. The static app displays evidence and continues to provide its existing deterministic Copilot. Optional generation uses the existing loopback Ollama bridge only after checking the explicit local-model checkbox; its explanations are unverified. No new hosted LLM or cloud integration.

Personalized ML fits a shrinkage weekday model on up to 90 recorded days, excluding today, subscriptions and debt payments, comparing with a mean baseline on a chronological seven-day holdout. It reports MAE and chooses the lower-error model. Requires 21 days and seven nonzero days; missing records are treated as zero recorded spending, not necessarily actual zero. Financial memory uses existing goals, profile and category corrections, without new hidden persistence. Future Self compares purchase/no-purchase under user assumptions for 12/60 months (total monthly spending must include obligations; no investment return), with the existing Digital Twin linked for 90-day simulations. Neural Graph links current record groups and explicitly created account/goal links, not inferred causal relationships. Financial Wrapped has five animated monthly scenes, same-day prior-month comparison for the current month, and a locally exported SVG card with amount hidden by default. All modules are bilingual and preserve the existing finance state. No real-data pilot or production audit is claimed.

## Bilingual interface 6.1 — Azerbaijani / English

Use AZ / EN under the gear or in the top bar of All tools. The choice persists in a separate localStorage key; language changes preserve financial records, entered form values, category IDs and all existing video/motion functionality. The English dictionary covers navigation, common forms, main panels, labels, validation and many generated messages across the 14 views and six Savings Lab tabs. English natural-language expense entry supports numeric AZN amounts, common date words and existing categories. Local English Copilot covers common finance intents using the existing calculation engines. Optional local LLM output, user-entered names/notes, exported reports, external browser services and less-common generated messages may remain in their original language. No cloud translation service is used; amounts remain AZN. `dev/i18n-en.js` and `dev/i18n.js` are reference source copies; inline HTML is the runtime. See CI for the actual bilingual regression results.

## Infinity 6.0 — cinematic composition

A unified cinematic visual hierarchy combines the three existing local films with a fade-in on decoded video, finite SVG orbit and light-sweep effects, a nonblocking brand reveal, numbered scene chapters and restrained desktop pointer parallax. The dashboard retains its existing financial cards and charts in a refined responsive Bento-style composition. Copilot has an illustrated orb and status linked to the actual existing request lifecycle, without artificial processing delays or fabricated AI results. The current film is identified as illustrative; all financial functions and records remain unchanged. There is no design studio or new settings menu. Existing motion pause, OS reduced-motion preferences, static fallback and offline video caching remain supported. The reference files are `dev/infinity.css` and `dev/infinity.js`; the inline HTML is the runtime. See CI for actual browser regression results. Live Pages deployment and physical-device performance are separate checks.

## Spectra 5.7.1 — automatic cinematic video backgrounds

The separate Design / visual studio panel and appearance preferences have been removed. Background films are selected automatically by workspace: the new original **Nebula** film (silent six-second VP9 WebM, 240×136, 12 fps, 5,474 bytes) for the dashboard, future and analytics; Lumen for Qənaət Lab and AI Copilot; Aurora for other workspaces. All three assets are local and cached by the service worker. The existing animation pause and OS reduced-motion preferences remain effective. The daily calendar visualization and all previously existing financial workflows are retained unchanged. No new finance features, settings panels or finance data changes. See CI for browser checks; live Pages deployment and independent device performance are not verified.

## Atlas 5.6 — cinematic depth, accessible data and direct navigation

Atlas retains both local WebM films and all 14 finance workspaces. Finite SVG orbital light effects add visual depth. Two gauges compare actual recorded spending against the monthly budget, separately from calendar elapsed time. Expandable exact-value tables accompany daily, seven-day, stress-test and forecast-accuracy charts. The tool finder jumps directly into matching Qənaət Lab tabs with a result count and current tab indicator. Escape explicitly dismisses search, including from the search input. Reduced-motion and existing pause controls remain in effect. No finance engine or schema changes.

The inline HTML is the runtime source; `dev/atlas.css` and `dev/atlas.js` are presentation references. `tests/test_atlas.py` covers exact gauges, chart tables, navigation and state isolation. See CI for actual test results. Live deployment and physical-device performance remain separate checks.

## Prism 5.5 — purposeful motion and mobile-first navigation

Prism retains both local cinematic background films (Aurora and Lumen) and all fourteen existing financial workspaces. Every hero gains a finite animated SVG light-ribbon layer, while the main dashboard places its existing financial KPIs and charts before the three-step navigation flow. A five-action mobile dock exposes overview, expenses, the existing expense dialog, savings and tools. A searchable tool directory with Ctrl/Cmd+K, keyboard selection and Escape uses only static names and descriptions of existing views; it does not search or transmit private financial records. A thin scroll-position indicator, exact-value KPI change feedback, layered hero transitions and refined chart surfaces improve orientation without inventing numbers. Motion controls and reduced-motion preferences remain supported.

No financial calculations, data schema, external integrations or financial capabilities were expanded. Both previously created videos remain in the offline app shell. New presentation reference files: `dev/prism.css` and `dev/prism.js`. Inline HTML is the runtime source. The new `tests/test_prism.py` checks navigation, search, keyboard access, mobile dock, video presence, reduced motion and unchanged financial state. See CI for actual test results; live Pages deployment and device performance are separate checks.

## Lumen 5.4 — cinematic visual refinement

Two local silent background films share one video player. The original Aurora is retained; the new Lumen ribbon film is an original procedurally rendered seamless 6-second VP9 WebM (160×90, 10 fps, 3,570 bytes), assigned to the overview, savings lab and AI analytics. The other workspaces retain Aurora. Every hero has a decorative animated SVG signal constellation, in its group color; it is explicitly illustrative, not financial data. A contextual group rail links the existing tools, and card, chart and quick-entry surfaces have been refined. The motion switch, reduced-motion handling, visibility pause, data-saving behavior and static fallback are preserved. Both clips are cached for offline playback. No finance logic, data schema or new finance capability was added. See `tests/test_aurora.py` for video decoding and existing workflow regressions; independent device performance and live Pages deployment remain unverified.

## Aurora 5.3 — cinematic presentation and workflow navigation

The 14 existing workspaces retain their finance functions and records. Four visually themed groups (daily management, planning and savings, intelligent analytics, settings) now have numbered navigation and current-section breadcrumbs. The dashboard's three-step workflow (record, plan, optimize) links to existing tools. Long workspaces and Qənaət Lab tabs expose expandable section outlines with keyboard-focusable jump targets; no financial actions are automated or moved into destructive shortcuts.

An original silent 4-second **WebM** abstract Aurora background (`assets/aurora.webm`, VP9, 320×180, 12 fps, 3,815 bytes) is shared by the active hero, with four CSS color treatments and a contrast scrim. It was procedurally rendered as abstract light waves, not recorded user information. One video element is reused; playback pauses when the hero is outside the viewport or the document is hidden. Reduced motion, data-saving preferences, unsupported codecs and autoplay restrictions fall back to a static gradient. The global animation control saves only a separate UI preference. It also disables the existing motion scenes and transitions. The existing 14 illustrative motion scenes remain, plus clearer section transitions and numbered tabs.

The service worker caches the static local video and handles byte ranges for offline playback. No third-party video service, additional font, or new financial function was introduced. `dev/aurora.css` and `dev/aurora.js` document the presentation code; inline HTML is the runtime source. `tests/test_aurora.py` tests actual video decoding, reduced motion, UI preference persistence, workflow and section navigation, unchanged financial state and responsive layout. See GitHub Actions for actual test results. Mobile device and cross-browser performance are not independently audited.

## Motion Studio 5.2 — visual refinement only

The fourteen existing workspaces now have distinct, original, lightweight SVG motion scenes (the existing dashboard artwork plus thirteen contextual scenes): expense ledger, recurring payments, analytics, AI, planner, digital twin, spending DNA, receipt scanner, life finance, connectivity, recovery lab, alerts and preferences. Six existing Qənaət Lab tabs receive contextual intro panels. Illustrations are decorative and contain no fabricated user financial data.

Motion: staged card entrances as they intersect the viewport, finite scene reveal and scan animations, replay controls, button feedback, result/chat/toast transitions, tab choreography and keyboard/pointer/touch chart inspection. Exact data labels come from existing chart points; no financial results are interpolated or modified. Short transitions use opacity and transforms where practical. Illustrations finish within a few seconds; reduced-motion preferences suppress animation and replay controls. Dark and light themes remain supported. No remote font, animation library, video file or new financial feature was introduced.

Sources informing the motion choices: [Material motion](https://m1.material.io/motion/material-motion.html), [Fluent motion](https://fluent2.microsoft.design/motion/), [NN/g purposeful animation](https://www.nngroup.com/articles/animation-purpose-ux/), [web.dev animation performance](https://web.dev/articles/animations-guide) and [reduced motion](https://web.dev/articles/prefers-reduced-motion). These are design references, not external dependencies or evidence of a measured performance improvement.

The embedded HTML remains the runtime source of truth. `dev/motion-studio.css` and `dev/motion-studio.js` are readable reference copies. `tests/test_motion_studio.py` covers scene count, replay, chart pointer/keyboard feedback, state isolation, reduced motion and responsive/dark views. Check CI for actual regression results; no independent device usability or performance audit is claimed.

## Experience 5.1 — design refinement, not a feature expansion

The 14 existing views and all finance workflows remain. This release reworks presentation: grouped navigation, responsive hierarchy, consistent light/dark tokens, dashboard overview, original local SVG motion illustration, finite transitions, focus-visible controls, tables, forms and empty states. Motion honors reduced-motion preferences. No external video/font/animation library was introduced; the hero is animated SVG rather than a video file.

Charts use recorded values and existing calculation results: daily recorded expenses, future-dated expense records, budget and forecast, six-month income/expenses, subscriptions, twin example trajectory, health coverage, VAT/refund recovery, potential versus user-confirmed savings, personal price index and confirmed forecast comparisons. Existing what-if, salary runway, payday allocation, rescue, stress, basket and installment results also receive visual comparisons. Labels preserve the distinction between recorded, planned, simulated and confirmed amounts.

The local data schema, finance engine, forecast assumptions and backend integrations are not expanded. The UI does not fabricate chart data. The inline HTML remains the runtime source of truth; `dev/experience.css`, `dev/experience-motion.html` and `dev/experience-charts.js` are readable design reference copies. The PWA cache revision is updated. JavaScript syntax and mock-DOM startup, blank/demo state, all 14 views and chart state isolation passed. `tests/test_experience.py` adds desktop/tablet/mobile, reduced-motion and dark-theme checks to GitHub Actions. Inspect the latest Actions run for real browser results.

## New in 5.0 — Predict · Optimize · Recover

Open **Qənaət Lab**. The existing 4.0 features are retained. Six workspaces:

| Workspace | Implemented features |
|---|---|
| Pulunu geri al | VAT recovery estimator (17.5% cashless / 5% cash of eligible VAT), 12-character fiscal-ID candidate extraction from receipt text, 90-day registration and 30-day waiting dates, duplicate check, manual official-portal status, refunds/cashback, user-confirmed vs potential savings |
| Maaş və risk | Next-payday runway, 15-day salary-delay scenario, payday allocation, user-approved budget rescue scenarios, six financial stress scenarios, savings-goal purchase impact |
| Ağıllı alış | Exact bounded store-subset basket optimization (up to 10 stores), latest manually recorded offers and travel fees, matched-product fixed-quantity personal price index, fee/subscription increase signals |
| Maliyyə inbox | Text, copied SMS, voice, receipt and manual bank-entry queue; edit/confirm/link existing expense or save a new one; financial graph linking expense, goal and account label |
| Həyat və hədəflər | Installment comparison and overlapping monthly schedule, annual/life event plans, freelancer receivables, warranty and price-watch reminders, purchase cooling-off, recorded assets/debts, family planning |
| AI & məxfilik | Closed-period forecast snapshots and MAE/WAPE, explainability, contextual financial lessons, consent notice, JSON and encrypted backup, v5 deletion |

**VAT source:** Azerbaijan State Tax Service, [official guidance](https://www.taxes.gov.az/az/page/ticaret-ve-ya-iase-obyektlerinden-alinmis-mallara-gore-odenilmis-edv-nin-qaytarilmasi), checked 12 December 2026. Eligibility depends on transaction type and official confirmation. The tool uses the eligible VAT printed on the receipt, not total purchase amount. It never sends fiscal IDs or submits claims to the portal. Open the official portal yourself. Other recoveries are not added automatically to cash balance. The savings dashboard shows user-confirmed results, not independent verification.

### Optional family collaboration

The existing self-hosted sync service now has `/api/family` endpoints with authenticated owner/editor/viewer roles, membership removal and optimistic revisions. Enter the same sync server in Bağlantılar and log in. In Qənaət Lab → Həyat və hədəflər, create a group, list groups, invite already registered accounts, and read or publish with a separate family passphrase. Only family allocations and family-tagged plans are shared, encrypted in the browser. No personal expense or receipt data is automatically shared. Sharing is manual; removed members may retain previously downloaded copies. Rotate the family key after membership changes. This is not a hosted production service, and its security and real-device flow still require review.

### Model lab and startup validation

`services/model_lab.py` provides optional offline experiments: a TF-IDF character-ngram logistic regression with grouped holdout and Macro F1 vs majority baseline; chronological daily forecast baseline comparison with MAE/WAPE. Install `requirements-model-lab.txt` and use consented, anonymized datasets described in the script. It is not connected to the runtime, and no accuracy score is claimed without data. See `docs/V5_PRODUCT_VALIDATION.md` for a proposed 12-week pilot, success metrics, pricing hypotheses and integration gates.

### v5 boundaries

No real-time bank connection, automatic VAT claim, live market feed, automatic price-drop polling, paid subscription billing or server push delivery has been activated. Basket prices and price-watch observations are user inputs. Rescue is constrained arithmetic, not an autonomous money-moving AI. The financial graph is a local relational linking prototype. OCR and voice remain browser-dependent. The family server code is included but not deployed. Tests in `tests/test_v5_core.cjs`, `tests/test_v5.py` and `tests/test_family_sync.py` cover isolated algorithms, browser workflows and optional service role checks. Inline syntax, eight calculation checks, mock-DOM startup/reset, VAT and inbox form handlers and family payload validation passed during development; real browser/backend tests have not yet been executed in this environment.

## New in 4.0 — Autonomous Financial Intelligence prototype

**AI Gələcək:** 30/60/90-day digital twin, paired baseline/purchase simulations, empirical daily-spending bootstrap (400 seeded paths when history is sufficient), negative cash-flow risk, early budget depletion date, historical counterfactual, explainable health score and seven deterministic analysis modules. These deterministic modules are not autonomous agents, calibrated financial predictions, or a credit score. An optional local Ollama workflow runs four grouped specialist prompts and a supervisor for explanations. Enter starting cash and future income assumptions manually.

**Vərdişlər:** rule-based Spending DNA, spending leak scenarios, subscription review, weekly report, XP/achievements and student/freelancer/family modes. No trained clustering model or automatic cancellation. User-entered goals remain local.

**Çeklər:** optional browser OCR using Tesseract.js 5.1.1 (Azerbaijani + English), receipt text parsing, editable line items, reviewed total and historical line-amount comparison. OCR assets load from third-party services on consent; the external script is trusted to execute within the app. Do not use sensitive receipts unless comfortable with this dependency. No OCR accuracy benchmark; quantities/unit prices, discounts and totals require review.

**Həyat planı:** emergency fund, debt balance and payment schedule (no amortization/interest engine), local family allocations, cent-exact equal split and settlement tracking, manual currency conversion. No bank transfers, shared live family accounts or live FX feed.

**Bağlantılar:** manifest and service worker for offline PWA, foreground browser risk notifications, AES-GCM encrypted portable backups (PBKDF2-SHA256, 600,000 iterations), optional self-hosted account/snapshot API and Telegram CSV capture companion.

### Optional service deployment

The GitHub Pages version runs without credentials. For the sync service:
```bash
pip install -r requirements-sync.txt
export SPENDNOTE_ALLOWED_ORIGINS=https://turqan522.github.io
export SPENDNOTE_OPEN_REGISTRATION=1
uvicorn services.sync_server:app --host 127.0.0.1 --port 8787
```
Expose the service only behind a correctly configured HTTPS reverse proxy with request limits, access controls, backups and monitoring. Close registration after creating accounts. Enter its HTTPS origin in Bağlantılar; account passwords are separate from the backup passphrase. Snapshots are encrypted client-side, sessions expire after one hour, and sync is explicit last-write-wins upload/restore. The prototype has not undergone security review; do not use it for sensitive production data. The GitHub Pages origin itself is shared by all projects under the same account. Local storage is unencrypted.

For the Telegram bot, create a bot using BotFather, provide its token and an explicit authorized numeric user-ID allowlist in environment variables, then:
```bash
python services/telegram_bot.py
```
Use a private chat, confirm entries with /yes, export with /export, and import the CSV using the planner. Bot messages pass through Telegram and the bot host. Bot records are separate from the app until CSV import. Do not commit tokens or databases.

### Release status and limitations

The static v4 feature code, PWA assets, and optional sync/bot source are committed. Live account hosting, actual Telegram credentials, certified open-banking provider access, background push delivery, production security review and hosted autonomous LLM agent orchestration are **not** configured. Open Banking is supported only by a manual normalized expense CSV workflow; no API consent flow or connection is claimed. Ollama remains an optional local explanation layer, including a specialist-team review under AI Gələcək when served via python server.py. Voice Copilot supports browser speech recognition and speech synthesis; Azerbaijani availability depends on the device. Real OCR, browser install, notification permission, encrypted cross-device sync and bot API flows need end-to-end testing. The deterministic twin, payment scheduling, split allocation, JavaScript syntax, markup references, receipt parsing, startup/render with a mocked DOM, reset and new navigation were checked in isolation. The full browser suite and Python services have not been executed here.

## New in 3.0 — Financial Command Center

Open **Planlayıcı** from the main navigation.

| Feature | What it does |
|---|---|
| Income tracking | Record dated income; monthly recorded cash flow = income − expenses to date − recorded savings contributions |
| Savings goals | Create multiple targets, add contributions, undo the last contribution, calculate progress and required weekly amount to a deadline |
| Category envelopes | Set separate monthly category caps; 80% and over-limit alerts appear in the main notification center |
| Payment radar | List upcoming subscriptions and planned expenses over 30 days, plus the earliest outstanding overdue subscription occurrence |
| Financial coach | Explain small-expense totals, category concentration, matched-day month comparison, subscription burden and recorded cash flow |
| Six-month trends | Compare recorded income and expense totals with shared chart scaling |
| CSV import | Preview up to 1,000 expense rows, validate positive AZN amounts and dates, automatically classify missing categories, skip exact date/name/amount duplicates |
| Monthly report | Download a CSV summary of income, expense, savings, net recorded cash flow and categories |
| Dark mode | Persistent light/dark display preference |
| Copilot 3.0 | Ask about income, goals, micro-spending, previous-month comparisons and category limits |

Old local data and JSON backups are supported; new planner data lives in the optional `v3` field of the existing storage schema. Demo income and goal data are fictional. Recorded cash flow is not a verified bank balance, and goal contributions are not bank transfers. CSV duplicate matching can skip legitimate identical transactions; review the preview and enter those manually if needed. CSV imports support the provided template and the app's expense CSV format. No bank connection or background push service is provided.

Try asking Copilot: `Yığım hədəfim nə qədər qalıb?`, `Bu ay gəlirim nə qədərdir?`, `Kiçik xərclərim nə qədərdir?`, `Ötən ayla müqayisə et`.

## Intelligence pipeline

| Module | Method |
|---|---|
| Text understanding | Azerbaijani/English lexicon, number-word conversion, dates, amounts, supported multi-expense delimiters |
| Categorization | Naive Bayes scoring + word roots, bigrams, fuzzy edit distance, user-correction similarity and entity rules |
| Explainability | Model-fit tiers, matched signals, correction feedback; not calibrated probabilities |
| Forecast | Up to 60 days of daily non-subscription spending, weekday-conditioned empirical bootstrap, 1,200 seeded scenarios with sufficient data |
| Risk | Fraction of simulations over budget; 10th–90th percentile interval; no probability with insufficient history |
| Anomalies | Category-relative median and robust MAD score, requiring five earlier records |
| Recurrence | At least three similarly named and priced expenses with approximately monthly intervals |
| Copilot | Intent matching and computed statistics; optional Ollama generation |
| What-if | Future variable spending reduction and extra expense scenario |

## Examples

- `Dünən kofeyə 5 manat, taksiyə 8 manat`
- `beş manat əlli qəpik kofe`
- `netflx 12 manat`
- `Ay sonu riskim nədir?`
- `Hara ən çox xərcləmişəm?`

Review extracted records before saving. Ambiguous text, multiple bare numbers and uncommon date formats may need manual correction. Speech recognition depends on browser support, permissions and possibly a browser-vendor service. No background push notifications, bank integration, encrypted account sync, or real-world validated model accuracy are claimed. Forecasts and anomalies are statistical signals, not guarantees. Simulated risk assumes logged history represents future behavior. LocalStorage is not encrypted. Demo data is fictional.

## Structure

- `index.html`: complete standalone responsive application, including embedded AI modules.
- `ai.js`: readable extracted reference copy of core models.
- `ui-ai.js`: readable extracted reference copy of UI integration.
- `server.py`: optional Python standard-library local LLM bridge.
- `tests/test_browser.py`: Chromium smoke and AI regression checks.
- `tests/test_planner.py`: planner browser regression checks for income, limits, goal contributions, CSV and dark theme.

The embedded scripts in `index.html` are the runtime source of truth; synchronize corresponding embedded code when modifying extracted modules.

## Tests

The inline `index.html` remains the runtime source of truth; `dev/v4-*.js`, HTML and CSS are readable development reference copies. `services/` contains optional backends. Run browser tests with Playwright on a local machine.

```bash
pip install playwright
playwright install chromium
python tests/test_browser.py
python tests/test_planner.py
python tests/test_v4.py
python tests/test_v5.py
python tests/test_experience.py
python tests/test_motion_studio.py
python tests/test_aurora.py
node tests/test_v5_core.cjs
```

With system Chromium on Linux, set `CHROMIUM_PATH=/usr/bin/chromium` if needed. Checks cover parsing, categorization, feedback, unknown input, batch confirmation, Copilot, what-if, anomaly/recurrence fixtures, deterministic forecast and mobile layout. The Python bridge was syntax-checked; actual Ollama generation requires an installed model and was not tested here.

The 3.0 inline JavaScript passed syntax checks and isolated tests for goal calculations, month rollover, planner validation, CSV validation/deduplication and calendar calculation. The new Playwright suite is included but requires a browser-capable environment to execute.

## GitHub deployment

The source is available at [Turqan522/SpendNote](https://github.com/Turqan522/SpendNote). To publish a fresh copy in another repository, use the following commands (adjust the remote):

```bash
git init -b main
git add .
git commit -m "Release SpendNote Intelligence 5.0"
git remote add origin https://github.com/Turqan522/SpendNote.git
git push -u origin main
```

Alternatively use GitHub CLI after authentication and committing: `gh repo create SpendNote --public --source=. --remote=origin --push` (public source visibility; choose `--private` if desired). For static hosting, enable GitHub Pages under Settings → Pages → Deploy from a branch → main → / (root). Do not commit personal budget exports.

