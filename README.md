# SpendNote Intelligence 3.0

> Kiçik xərclər, böyük fərq. — Explainable, privacy-first personal budgeting.

Azerbaijani-first personal finance platform: short expense descriptions become structured records, subscriptions are monitored, and month-end budget risk is estimated. The static app needs no API key or cloud backend.

## Quick start

Open `index.html` in Chrome or Edge. The initial dataset is labeled **demo**; select **Öz büdcəmlə başla** to start from an empty budget. Data is saved per browser origin in localStorage. Export a JSON backup before changing origins or clearing browser storage.

### Optional local LLM (Ollama)

Install Ollama separately and download a local model (example: `ollama pull qwen2.5:3b`). Start Ollama, then run `python server.py`. Open `http://127.0.0.1:8765` and select **Lokal LLM ilə əlavə izah** in AI Copilot. The bridge calls Ollama's local `/api/chat` endpoint. Change the model with the `SPENDNOTE_MODEL` environment variable. The default Copilot is deterministic; the optional LLM expands its answer using computed statistics. LLM output may be inaccurate; the separately computed numbers are the reference. The question and selected computed context are sent to the loopback bridge only when opted in. The server is not intended for public hosting. GitHub Pages supports the static version only.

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

```bash
pip install playwright
playwright install chromium
python tests/test_browser.py
python tests/test_planner.py
```

With system Chromium on Linux, set `CHROMIUM_PATH=/usr/bin/chromium` if needed. Checks cover parsing, categorization, feedback, unknown input, batch confirmation, Copilot, what-if, anomaly/recurrence fixtures, deterministic forecast and mobile layout. The Python bridge was syntax-checked; actual Ollama generation requires an installed model and was not tested here.

The 3.0 inline JavaScript passed syntax checks and isolated tests for goal calculations, month rollover, planner validation, CSV validation/deduplication and calendar calculation. The new Playwright suite is included but requires a browser-capable environment to execute.

## GitHub deployment

The source is available at [Turqan522/SpendNote](https://github.com/Turqan522/SpendNote). To publish a fresh copy in another repository, use the following commands (adjust the remote):

```bash
git init -b main
git add .
git commit -m "Release SpendNote Intelligence 3.0"
git remote add origin https://github.com/Turqan522/SpendNote.git
git push -u origin main
```

Alternatively use GitHub CLI after authentication and committing: `gh repo create SpendNote --public --source=. --remote=origin --push` (public source visibility; choose `--private` if desired). For static hosting, enable GitHub Pages under Settings → Pages → Deploy from a branch → main → / (root). Do not commit personal budget exports.
