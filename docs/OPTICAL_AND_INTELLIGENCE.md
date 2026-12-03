# Sprint 05 — Optical Engine & UI expansion
Prior CI #11 passed; preview READY. Keep feature branch and draft PR.
## Deliverables
- SDK 56 recommended Skia 2.6.2. One bounded optical lab samples a procedural scene with adjustable coordinate distortion, edge highlight and chromatic dispersion. Not live UI background refraction. Native Skia and on-demand web CanvasKit (same-origin wasm via setup-skia-web); vector fallback. No automatic global renderer replacement.
- My Universe, Life Inbox, My Rules, Decision Studio. Session-only shared state, explicit links/notes capture, promote note into Playbook, editable rule toggles, decision history and actual record counts. No URL fetching, inference, database or AI. Three synthetic candidates; transparent score inputs and deterministic weighted ranking; zero weight sum => no result; fit rule actually filters candidates.
- Optical lab is an extra developer route, not a product screen. Four new approved product screens. Four tabs preserved.
## Acceptance and rollback
Install, 8 domain tests, TypeScript, web export including wasm, iOS/Android JS exports; actual browser interaction and native compilation/device tests still required. Verify fallback on failed CanvasKit or shader compilation, switch to opaque, navigation and session data across screens, no network fetch of Inbox URL, rule filter and weights. Evaluate frame time on real midrange Android before applying Skia to all controls; do not measure simulated results. Revert sprint commit to 8a98ba0 if regressions. No main merge.
References: https://docs.expo.dev/versions/v56.0.0/sdk/skia/ ; https://shopify.github.io/react-native-skia/docs/shaders/overview/ ; https://shopify.github.io/react-native-skia/docs/getting-started/web/
