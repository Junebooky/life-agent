# Sprint 08 — Product Capture & Fit Memory
- Opt-in device-local Fit persistence with versioned validated JSON; native expo-sqlite key-value, web localStorage. No encryption or cross-device sync. Default off. User can delete saved and current Fit data. Preview origins differ. No sensitive real data in QA. Other Life records still session only.
- Inbox link sends local capture ID to Fit. User selects category, enters product name and pastes a comma/tab size table. Explicit header aliases can reorder named columns; ambiguous circumference headers, missing and invalid rows rejected. Confirm preview and measurement conventions before replacing existing category product. No website fetch, OCR or AI. Existing diagram remains.
- Acceptance: domain tests, web and native JS exports, actual browser persistence/reload/delete and import flow; native device storage QA required. Rollback to 6844a0f. No main merge.

Selected favorite reference is retained per category. Importing a real product starts with empty fields rather than copying fixture measurements. Existing product replacement is disclosed.

An Inbox link with an exact match in the current user-entered Fit size tables offers the saved comparison for each matching category. It does not read the site or infer shared product identity across different URLs. Unmatched links still hand off only the local capture ID and open the explicit input and confirmation flow. Removing or changing a Fit product removes the derived match without new persistence or duplication.
