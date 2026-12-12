# SpendNote 5.0 — product validation plan

## Product promise
Predict · Optimize · Recover. Measure user-confirmed value, not chatbot interactions.

## Pilot (proposed, not conducted)
Recruit 50–100 consenting Azerbaijani students and young professionals; include irregular earners. Begin with fictional/demo financial data for usability sessions, then allow participants to choose whether to record their own data locally. No collection of card numbers, fiscal IDs, receipt images, income or spending histories for research by default. Use separate consent for anonymized metrics. Participants may withdraw.

- Weeks 1–2: 10 interviews and 5 task-based usability sessions. Test the expense entry, next-payday runway and VAT tracking flow.
- Weeks 3–4: local prototype pilot, accessibility and mobile tests. Measure task completion and duplicate-entry rate.
- Weeks 5–8: test basket/price observations, recovery reminders, verified savings and forecast coverage; compare with baseline.
- Weeks 9–12: evaluate retention, willingness to pay, usability and trust; prioritize real partner integrations only after approval.

## Metrics
| Metric | Definition |
|---|---|
| Activation | Completes first reviewed expense and one useful action |
| Weekly retention | Returns and completes one action within a given week |
| User-confirmed savings | Documented avoided cost, excluding repeated recovery entries |
| Recovery | Actual VAT/refund confirmed by user, shown separately from avoided spending |
| Forecast quality | MAE and WAPE on closed periods, number and coverage |
| Reconciliation quality | Correct links / reviewed candidate links; false merges tracked |
| OCR quality | Field exact-match against consented labeled receipts |
| Conversion intent | Voluntary response to pricing experiments, not purchase proof |

Do not report user-confirmed savings as bank-verified savings. Do not conflate potential and realized amounts.

## Pricing hypotheses
Free: core tracking, basic analytics, VAT tracking. Pro: test willingness at 4.99 AZN/month for predictive and optimization features. Family: test 8.99 AZN/month for shared planning. No paywall, billing, payment processing or subscription revenue implemented. Prices are hypotheses.

## Next production gates
1. Independent security/privacy review, data inventory, threat model, recovery and deletion workflow.
2. Verified open-banking provider and explicit consent; no credentials scraping.
3. Official VAT portal integration only if permitted; no automated login or refund requests.
4. Licensed or partner market feeds with matching SKU, pack size, price date, stock and delivery fees.
5. Production notification service, opt-in push, server deployment, real-device tests.
6. Evaluation on consented labeled datasets. No real accuracy/ROI claims before validation.
7. Pilot, willingness-to-pay study and partner discussions.

The local v5 prototype uses manual inputs instead of unapproved external feeds. The optional family API uses encrypted snapshots and access roles but requires hosting and security testing. The existing local LLM integration is an explanation layer, not a money-moving agent.
