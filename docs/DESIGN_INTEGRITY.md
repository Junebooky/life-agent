# Life. design integrity review

Base: `booky/custom-me-shared-first`. The Editorial and typography-pilot branches are not merged into this correction. Food Guide feature work is kept separate. No changes to production behavior, navigation labels, data schema, garment calculations, or brand color tokens are proposed here.

## Design decisions

- The existing scale lives in shared typography tokens. Display, heading, section and title use 300. Body and supporting text use 400. Only explicit emphasis uses 500. Comparison metrics use tabular numerals, not heavier text. A 32/40 display role applies below 360px and prevents the Korean Agent question from leaving a final two-character line.
- Fit Studio and Experience Log render the same record card. The record title, measurement rows, and actions have separate hierarchy. Fit uses the existing geometry and motion; the comparison figure keeps the 156-unit SVG frame pending the measured browser review below.
- Home keeps its centered Orb and “Made for you.” Agent uses the same moving idle Orb; it does not imply AI analysis. Only supported navigation is shown. Tabs are unchanged.
- Native iOS glass, Native Tabs, custom GlassMaterial layers, and preference providers remain unchanged. Primary actions retain Neutral Liquid Glass. Secondary, tertiary and destructive actions use shared, lower-emphasis controls. Embedded rows remove the extra surface without changing their destination.
- The browser-native Playground picker has an explicit HTML name. Native pickers are unchanged apart from a visible label; their actual screen reader focus and announcement must be tested on-device.

## Reproduce the actual app review

Run the Expo web export via `python3 scripts/qa/serve-web.py` and then:
```sh
python3 scripts/qa/design-integrity.py --screenshots /existing/review-directory --axe /path/to/axe.min.js
```

The review opens nine routes at 320, 390, 430 and 1366 px and captures the actual rendered Expo app. It checks heading weights and control layout, the public Musinsa chart through the existing Fit import, a shared scale and measurement highlight, and the recorded item in both Fit Studio and Experience Log. The script briefly resizes the actual SVG DOM to compare 116 with 156, restores 156, and reports the geometry scale. No mock page, new diagram, or toggle is added for the rejected layout. Wear measurements are synthetic.

Use `docs/RELEASE_REVIEW.md` for behavioral regressions. JS platform export is not a native build or device pass. On physical iOS and Android, verify VoiceOver/TalkBack, larger system text, keyboard, dynamic glass and opacity, motion reduction, scroll performance, iOS Native Tabs and Android material. Do not merge or deploy to Production without approval.

## Height decision

Keep 156. With the public tee fixture, 116 did not shrink the outlines at 320 or 390 px because width was limiting, but it slightly reduced scale at 430 px (1.382 → 1.348). The taller pants fixture lost about 26% of its linear on-screen scale at both 390 and 430 px (1.313 → 0.976), reducing the visibility of the measured length and small seam details. Both sides stayed equal in each trial.
