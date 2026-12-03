# Sprint 07 — Size Intelligence Pro
## Strategy
Replace primary fit route's generated try-on with measurement-first comparison. Preserve original imagery and renderer assets for research, not default UI. No new dependencies or backend. Five garment categories (tee, shirt, knit, outer, pants); shoes require a separate model. Every row uses the same category field order and flat measurement convention. Inches converted to cm; no guesswork about circumference or missing fields.
## Ranking
All dimensions required. Compare each candidate with selected reference. Positive delta means larger dimension, negative smaller. Per-field weights 1–3; tolerance 0–20cm (initial illustrative 2cm). Sort all-within first, then weighted excess over tolerance, then weighted absolute distance; equal results remain equal. No candidate inside tolerance => show nearest but explicitly not within range. No statistical fit probability. Source metadata labels example vs user entry. Links stored without fetching; input comma/tab rows, no header, explicit confirmation. No actual product images or automatic extraction in this sprint.
## Memory
Session-only multiple references, one candidate table per category, explicit preference changes, experience rating and note. Actual purchased item can be promoted to reference only by explicit confirmation; no automatic learning or persistence. Use actual measured values rather than assuming chart values are measurements of purchased item.
## QA
Domain tests for unit normalization, category dimensions, missing, duplicate rows, ranking, weight changes, ties and out-of-tolerance. CI strict TS and web/native JS export. Real browser/device QA still required. Rollback to d519c85; no main merge.
