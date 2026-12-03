# Custom-Me delivery sequence

This checklist operationalizes, rather than replaces, [Master Plan](MASTER_PLAN.md), [Development Blueprint](DEVELOPMENT_BLUEPRINT.md), [Foundation QA](FOUNDATION_QA.md) and [Native First](NATIVE_FIRST.md). The 53 screens in the Master Plan are product scope, not a checklist of already-approved or built features.

1. **Reference alignment.** Reuse the shared neutral tokens, Card, GlassButton, floating GlassTabBar / system iOS tabs and IntelligenceOrb with its existing reduced-motion handling. Use a centered orb and translucent white surfaces. Preserve the useful Fit placement and readable text. Test all four tabs, narrow and wide viewport layouts, and Fit persistence after reload.
2. **Reproducible Foundation.** Generate and commit a compatible package lock, adopt a frozen install in CI, record Expo Doctor and exact-commit build results, and verify the app in mobile and desktop browsers. Never call JS bundle export a native build. Record actual device, Expo Doctor or release barriers honestly.
3. **Close the existing product loop.** Verify the real supported paths: save a link in Inbox → pass the local capture ID to Fit → explicitly confirm units and import → compare → deliberately record a fitting experience and promote it to a reference. Verify Inbox notes → Playbook and Rules → Decision separately. Fix reproducible gaps without adding services, new storage, or permissions.
4. **Review and release gate.** Return clean commits, matching screen captures, and test evidence. Keep the review branch separate until visual review and applicable native/device gates. Do not create production storage, add accounts/integrations, publish a production build, or merge open Foundation work on the basis of this checklist.

For each step, start by checking shared components/tokens and the latest branch. Make one reviewable change, test, record exact results, and then move on. Stop when only an approval or unavailable device is left.

## Release blocker: Expo 56 / Hermes V1

Expo Doctor reported 21 of 22 checks passing, with the Hermes V1 regression check failing for Expo 56.0.24 / React Native 0.85.3 and Hermes 250829098.0.10. The [official Expo notes](https://expo.dev/changelog/sdk-57#known-regressions) describe the memory regression and fixed SDK train. This blocks declaring native readiness; successful web or JavaScript bundle builds do not override it. Evaluate an isolated SDK upgrade and real-device checks before release. This change does not upgrade Expo or disable the Doctor check. Continue unaffected browser work on the review branch.
