# SpendNote Intelligence 4.0

> Kiçik xərclər, böyük fərq. — Explainable, privacy-first personal budgeting.

Azerbaijani-first personal finance platform: short expense descriptions become structured records, subscriptions are monitored, and month-end budget risk is estimated. The static app needs no API key or cloud backend.

## Quick start

Open `index.html` in Chrome or Edge. The initial dataset is labeled **demo**; select **Öz büdcəmlə başla** to start from an empty budget. Data is saved per browser origin in localStorage. Export a JSON backup before changing origins or clearing browser storage.

### Optional local LLM (Ollama)

Install Ollama separately and download a local model (example: `ollama pull qwen2.5:3b`). Start Ollama, then run `python server.py`. Open `http://127.0.0.1:8765` and select **Lokal LLM ilə əlavə izah** in AI Copilot. The bridge calls Ollama's local `/api/chat` endpoint. Change the model with the `SPENDNOTE_MODEL` environment variable. The default Copilot is deterministic; the optional LLM expands its answer using computed statistics. LLM output may be inaccurate; the separately computed numbers are the reference. The question and selected computed context are sent to the loopback bridge only when opted in. The server is not intended for public hosting. GitHub Pages supports the static version only.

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
```

With system Chromium on Linux, set `CHROMIUM_PATH=/usr/bin/chromium` if needed. Checks cover parsing, categorization, feedback, unknown input, batch confirmation, Copilot, what-if, anomaly/recurrence fixtures, deterministic forecast and mobile layout. The Python bridge was syntax-checked; actual Ollama generation requires an installed model and was not tested here.

The 3.0 inline JavaScript passed syntax checks and isolated tests for goal calculations, month rollover, planner validation, CSV validation/deduplication and calendar calculation. The new Playwright suite is included but requires a browser-capable environment to execute.

## GitHub deployment

The source is available at [Turqan522/SpendNote](https://github.com/Turqan522/SpendNote). To publish a fresh copy in another repository, use the following commands (adjust the remote):

```bash
git init -b main
git add .
git commit -m "Release SpendNote Intelligence 4.0"
git remote add origin https://github.com/Turqan522/SpendNote.git
git push -u origin main
```

Alternatively use GitHub CLI after authentication and committing: `gh repo create SpendNote --public --source=. --remote=origin --push` (public source visibility; choose `--private` if desired). For static hosting, enable GitHub Pages under Settings → Pages → Deploy from a branch → main → / (root). Do not commit personal budget exports.
