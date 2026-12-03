# Review branch: reproducible UI and release checks

Use `booky/custom-me-shared-first` and record the exact SHA. This checklist is a review aid, not approval to merge or deploy. Use public storefront measurements and synthetic reference garments only.

## Browser QA from the repository

```sh
npm ci
npm run typecheck
npm test
npm run build
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/qa/serve-web.py
```

In a separate shell, run these scripts against the loopback server on port 8756. For an existing Playwright-compatible Chromium, add `--chromium /path/to/chromium`. To repeat automated accessibility checks, supply `--axe /path/to/axe.min.js` to the directory, Playbook and supported Fit tests.

```sh
python3 scripts/qa/studio-directory.py
python3 scripts/qa/playbook-delete.py
python3 scripts/qa/inbox-delete.py
python3 scripts/qa/playbook-provenance.py
python3 scripts/qa/rule-provenance.py
python3 scripts/qa/fit-product-loop.py
python3 scripts/qa/fit-privacy-reset.py
python3 scripts/qa/fit-body-circumference.py
python3 scripts/qa/fit-input-recovery.py
python3 scripts/qa/fit-musinsa-size-table.py
python3 scripts/qa/fit-musinsa-pants-table.py
python3 scripts/qa/fit-musinsa-shirt-table.py
python3 scripts/qa/fit-press-feedback.py
python3 scripts/qa/fit-diagram-focus.py
python3 scripts/qa/fit-nearest-choice.py
python3 scripts/qa/fit-size-pair.py
python3 scripts/qa/live-motion.py
python3 scripts/qa/nutrition-compare.py
python3 scripts/qa/nutrition-input-recovery.py
```

The smoke tests cover SPA refresh and direct routes, navigation from Home and tab flows, shared Playbook and Inbox item deletion confirmation, Decision Studio filter provenance, Fit input and comparisons using public size charts, including which measurements are outside tolerance before the diagram, and nutrition calculations with three independently scaled SVG metrics. Check visible focus, readable typography and no horizontal scrolling at 320/390/430 px and desktop. Automated axe checks do not replace a manual screen reader review. Browser QA is local and must not exercise production data or accounts.

## Gates to close separately

- [ ] Review an approved preview tied to the exact candidate SHA. Record CI on that SHA, including any failed or unavailable checks.
- [ ] Recheck the existing Expo 56/Hermes memory regression in [the delivery sequence](DELIVERY_SEQUENCE.md#release-blocker-expo-56--hermes-v1). Any SDK change is separate work.
- [ ] Export platform bundles with `npm run build:native-js -w @life/mobile` for dependency coverage. Separately compile and run real iOS and Android development builds; JS export is not a device pass.
- [ ] Verify on iOS 26+, an older supported iOS, and Android: safe areas, keyboard, native Liquid Glass where applicable, font scaling, TalkBack/VoiceOver, reduced motion and reduced transparency, memory and scrolling.
- [ ] Obtain explicit approval before updating `main` or production. Keep the last verified release and its rollback reference available.

## Playbook at 320 px

The original browser flow exposed three identical delete buttons and one activation removed the corresponding note immediately. The updated flow gives every delete action the title of its note as its accessible context. The first activation opens confirmation and leaves focus on Cancel. A second distinct confirmation removes only that note; the list and other notes remain unchanged.

A fresh session has no saved notes. The Playbook input shows an example as guidance only; notes and the Universe knowledge count reflect explicit additions from Playbook or Inbox. A duplicate notice leaves the draft intact, and a browser refresh confirms that notes are session-only.

Inbox deletion confirms the exact item and explains scope. Removing a shared item from Inbox does not alter a copied Playbook note or a previously registered Fit product or reference.

Fit reset follows the same cancel-first confirmation. Verify that confirming clears current Fit records and the saved browser copy, turns off local opt-in after reload, and leaves other session records untouched.


## Size-to-size Fit comparison

Use a confirmed product table with at least two sizes. The original reference comparison remains the default. The two-size view uses a common viewport, grid and geometry for both candidates; selecting a measurement updates the signed difference from the left size to the right size. Undrawable or unverified seam details do not become fitting predictions. Verify distinct choices after a product change, correct source values, keyboard focus, reduced motion, readable narrow layouts and a return to the original reference comparison.

From the two-size view, select the alternative explicitly. When using a real registered product, open the chosen-size experience form with blank measurement fields; saving uses newly entered measurements, not the retailer table. Explicitly promoting that recorded experience selects it as a reference. Canceling creates no experience, and example products cannot be recorded.

To package a portable review of the public size-table example, run the pair test with `--capture /tmp/fit-review.json`, then run `python3 scripts/qa/export-size-pair-review.py /tmp/fit-review.json /tmp`. The HTML changes the displayed comparison between L and XL, and the SVG replays the app's captured L-to-XL outlines with a reduced-motion still. Both are examples, not an app preview or a release approval.
