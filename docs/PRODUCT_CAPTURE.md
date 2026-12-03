# Sprint 08 — Product Capture & Fit Memory
- Opt-in device-local Fit persistence with versioned validated JSON; native expo-sqlite key-value, web localStorage. No encryption or cross-device sync. Default off. User can delete saved and current Fit data. Preview origins differ. No sensitive real data in QA. Other Life records still session only.
- Inbox link sends local capture ID to Fit. User selects category, enters product name and pastes a comma/tab size table. Explicit header aliases can reorder named columns; ambiguous circumference headers, missing and invalid rows rejected. Confirm preview and measurement conventions before replacing existing category product. No website fetch, OCR or AI. Existing diagram remains.
- Acceptance: domain tests, web and native JS exports, actual browser persistence/reload/delete and import flow; native device storage QA required. Rollback to 6844a0f. No main merge.

Selected favorite reference is retained per category. Importing a real product starts with empty fields rather than copying fixture measurements. Existing product replacement is disclosed.

An Inbox link with an exact match in the current user-entered Fit size tables offers the saved comparison for each matching category. It does not read the site or infer shared product identity across different URLs. Unmatched links still hand off only the local capture ID and open the explicit input and confirmation flow. Removing or changing a Fit product removes the derived match without new persistence or duplication.

## Live retailer smoke test: NOMANUAL crop t-shirt
Source: [Musinsa product 5849432](https://www.musinsa.com/products/5849432) and [the brand's own size guide](https://nomanual-shop.com/product/detail.html?product_no=4211). Manually verified on 2026-12-04 KST. The retail product and its published measurements are real; the entered reference garment (47 / 52 / 63 / 23 cm in application order) is synthetic and is not a personal measurement.

The published order is length, shoulder, chest, and arm. The browser fixture labels these as total length, shoulder width, flat chest width, and sleeve length; a bare ambiguous `Chest` header must be rejected instead of silently interpreted. Confirmation of the measurement conventions must be explicit.

| Size | Shoulder (cm) | Flat chest (cm) | Length (cm) | Sleeve (cm) |
| --- | ---: | ---: | ---: | ---: |
| S | 45 | 50 | 60.5 | 22 |
| M | 47 | 52 | 62.5 | 23 |
| L | 49 | 54 | 64.5 | 24 |
| XL | 51 | 56 | 66.5 | 25 |

Run `python scripts/qa/fit-musinsa-size-table.py` with the local Expo web export and Playwright Chromium. It enters all four rows in the application, verifies consent and ranking, compares M and XL, asserts the reference and SVG scale do not change, verifies interpolation/no motion, validates side-by-side views and checks source retention and opt-in local restore. The retailer is not scraped by the app, and the fixture is not bundled as app sample data.

Input UX makes product labels and source units visible even after typing. Preview reports the number of rows and normalizes displayed values to cm. The user only confirms after a valid preview; table edits or unit changes clear confirmation and block saving. On an ambiguous chest header, the app explains how to check the seller's measurement convention rather than guessing. Recoverable comparison/storage untouched; no new data collection.

Comparison choices preserve the published/input size order rather than rearranging by distance. On a fresh route the computed closest result is shown, not a hard-coded M. A size the person explicitly selects remains selected in that comparison. Browser checks verify ordering and reopen with a synthetic reference that makes L the exact match.

A second retailer check uses [Musinsa Standard women's knit lounge pants](https://www.musinsa.com/products/2100521), the brand's own Musinsa size listing. It enters XS–L from the retailer's chart, verifies five measured values and explicitly ignores the missing optional hip column, checks the narrow 320/430 px layouts and the same-scale trouser SVG. Run `python scripts/qa/fit-musinsa-pants-table.py`; the reference values are synthetic QA data.

In categories with no saved garments, the readiness card identifies whether the reference, product table or both are missing. Its two controls open the corresponding real editors; after the first entry it shows what is already available and the one remaining action. It disappears once the comparison can be drawn. The live pants browser check exercises this empty → one input → complete flow at 320 and 430 px.
