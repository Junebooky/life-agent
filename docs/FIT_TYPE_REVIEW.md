# Custom-Me: Fit visual pilot and next delivery plan

**Approval boundary.** The pilot changes the two-size Fit comparison and the record card shown inside Fit. It does not change app-wide tokens, other screens (including the separate Experience Log), storage, motion timing, or fit calculations. Review the two actual mobile before/after views before promoting this style. No main merge or production deploy is part of the pilot.

## Proposed design

| Role | Fit pilot | Why |
| --- | --- | --- |
| Comparison heading | 22 / 29, semibold | An obvious start without competing with the result |
| Labels and support | 13–15 / 18–22 | Read instructions and choose dimensions without zooming |
| Size and delta | 20 / 26 and 28 / 34, semibold | Give the two sizes and their signed difference distinct emphasis |
| Vertical spacing | 4 within a label group, 8 between controls, 12 between comparison groups, 16 between sections and inside the record card | Group related content and reduce competing margins |
| Actions | 44 minimum touch targets, one primary action per record card | Keep the action to use the record as a reference distinct from deletion |

Dimensions are font size / line height in logical units. Keep device fonts, neutral Liquid Glass colors, meaningful SVG motion, and motion reduction. Keep both diagrams at identical scale on each viewport; on narrow screens reduce unused vertical space, not one candidate independently.

## Next work, in order

| Phase | Scope | Exit criteria | Estimate |
| --- | --- | --- | --- |
| 1. Normalize after visual approval | Turn the approved hierarchy and spacing into shared text roles, card patterns and an action hierarchy. Add examples to the existing component playground. | The approved Fit pilot renders through shared components with no visible regression. | 0.5–1 day |
| 2. Prove it on two different flows | Apply to Nutrition result and Playbook records first, then Home, My, the Studio directory and other existing views in small batches. | No overflow at 320/390/430 and desktop. At larger text, numbers, controls and long Korean labels remain readable and tappable. No surprise changes to data or behavior. | 1.5–3 days |
| 3. Improve the next Fit decision | Add a local, user-confirmed compare summary: chosen size, alternate size, relevant measurement deltas and size-table source. Link it back to the existing record flow; do not auto-save a recommendation or scrape a page. | Repeat the actual size-table input and select/cancel/record flow. The summary clearly separates garment differences from fit predictions. | 1–2 days |
| 4. Native and release review | Verify the reviewed style, reduced motion, large text, VoiceOver/TalkBack, typing and scrolling on actual iOS and Android devices. Evaluate the isolated Expo 57 candidate separately before approval. | Matching review build and CI artifacts, physical-device checks, visual approval and rollback reference before main or deployment. | 1–2 days once devices are available |

Estimates exclude feedback waits, device provisioning, and unexpected native compatibility work. No new backend, new permissions or extra screens solely to expand coverage.

## Reproduce the visual pilot

Run the local Expo web export with the SPA QA server. Run `python3 scripts/qa/fit-size-pair.py --review-crops <existing-directory> --check-type-review`
against the candidate. For baseline crops on the previous build, omit `--check-type-review`. The fixture uses the public size chart and synthetic wear data.
