# Custom-Me delivery sequence

This checklist operationalizes, rather than replaces, [Master Plan](MASTER_PLAN.md), [Development Blueprint](DEVELOPMENT_BLUEPRINT.md), [Foundation QA](FOUNDATION_QA.md) and [Native First](NATIVE_FIRST.md). The 53 screens in the Master Plan are product scope, not a checklist of already-approved or built features.

1. **Reference alignment.** Reuse the shared neutral tokens, Card, GlassButton, floating GlassTabBar / system iOS tabs and IntelligenceOrb with its existing reduced-motion handling. Use a centered orb and translucent white surfaces. Preserve the useful Fit placement and readable text. Test all four tabs, narrow and wide viewport layouts, and Fit persistence after reload.
2. **Reproducible Foundation.** Generate and commit a compatible package lock, adopt a frozen install in CI, record Expo Doctor and exact-commit build results, and verify the app in mobile and desktop browsers. Never call JS bundle export a native build. Record actual device, Expo Doctor or release barriers honestly.
3. **Close the existing product loop.** Verify the real supported paths: save a link in Inbox → pass the local capture ID to Fit → explicitly confirm units and import → compare → deliberately record a fitting experience and promote it to a reference. Verify Inbox notes → Playbook and Rules → Decision separately. Fix reproducible gaps without adding services, new storage, or permissions.
4. **Studio Directory and browser QA.** Link Home to the four existing studios using their existing cards and shared layout controls; verify desktop/mobile browser navigation and record remaining accessibility limits in [Foundation QA](FOUNDATION_QA.md).
5. **Review and release gate.** Return clean commits, matching screen captures, and test evidence. Keep the review branch separate until visual review and applicable native/device gates. Do not create production storage, add accounts/integrations, publish a production build, or merge open Foundation work on the basis of this checklist.

For each step, start by checking shared components/tokens and the latest branch. Make one reviewable change, test, record exact results, and then move on. Stop when only an approval or unavailable device is left.

## Release blocker: Expo 56 / Hermes V1

Expo Doctor reported 21 of 22 checks passing, with the Hermes V1 regression check failing for Expo 56.0.24 / React Native 0.85.3 and Hermes 250829098.0.10. The [official Expo notes](https://expo.dev/changelog/sdk-57#known-regressions) describe the memory regression and fixed SDK train. This blocks declaring native readiness; successful web or JavaScript bundle builds do not override it. Evaluate an isolated SDK upgrade and real-device checks before release. This change does not upgrade Expo or disable the Doctor check. Continue unaffected browser work on the review branch.

## Browser regression: Inbox handoff

Open Inbox with a synthetic HTTPS link and send it to Fit. The URL must remain outside the route query; only the local capture ID is passed. The product editor starts empty except for its source link. Reject an incomplete size row, require explicit confirmation for a valid row, then save. Change garment category and back: the same Inbox editor must not reopen from the already-saved handoff, and the saved product remains under its original category. A different Inbox capture still opens a new editor. Afterward record a synthetic fitting experience and explicitly select it as a reference. Verify Inbox notes reach Playbook and the enabled fit rule affects a recorded Decision. All operations still have their original persistence scope.

With the Expo web export served using SPA fallback, run `python scripts/qa/fit-product-loop.py --base-url http://127.0.0.1:8756` in an environment with Python Playwright and Chromium. The script uses a fresh browser context and synthetic fixtures, and is not part of the native runtime or the default CI job.

## Master Plan continuation queue

The five items above record the initial delivery order. From this checkpoint, use the six numbered milestones in the Master Plan. Test one change and move directly to the next viable item; a native-only blocker should not freeze unrelated browser work.

| Milestone | Execution and gates |
| --- | --- |
| 1. Foundation | Shared design, browser QA, and JS exports verified on the review branch. Expo Doctor and physical-device validation remain open. |
| 2. Complete UI | Studio Directory shipped. Fit Experience Log and My Collection present existing user records. Continue with Decision History. Inventory remaining routes/states against the Master Plan; build real interactions with approved inputs before exposing each screen. |
| 3. Motion | Audit current shared Cinematic primitives and reduced-motion alternatives, then refine measured issues. New engines, native visual/performance testing, and video services are separate gates, not implied by web effects. |
| 4. Intelligence | First verify local source evidence, explicit confirmation, rules, deterministic outputs, and feedback. Mark unconnected rules and extraction honestly; no silent source access. |
| 5. End-to-end | Fit and nutrition user-input comparisons with real unit validation, source display, deterministic results and explicit storage/consent controls. |
| 6. Release | Full browser regression and UI review, then physical-device and Expo Doctor gates. No preview-as-production or JS-export-as-native claims. |

Experience Log reuses the existing Fit session and the same card as Fit Studio. It lists only explicitly recorded experiences, has a loading/empty/recorded state, and exposes no new storage. Browser coverage: empty log; record within Fit; log opens through My and Fit; explicit opt-in restores the same experience after refresh; reset removes it. Roll back the view and entry points without changing the record format or session.

My Collection reads user and experience-derived garment references and user-entered product size tables directly from Fit, excluding examples. Each list has a real empty state and links to the relevant Fit category without modifying its selected reference. Browser smoke tests cover the empty state, two populated lists and links; no duplicate store is created.

Decision History presents the same session records from Decision Studio, My and My Universe. Records show the saved weights and filter, clearly identify the exercise as a synthetic comparison, and use the existing removal operation; no change to storage semantics.

### Milestone 2 coverage inventory

The first 24 logical screens/states in the Master Plan are Core, Studios, Personal Data and Experience Flow below. Existing in-flow states do not need duplicate screens solely to reach a count.

| Group | Usable now | Next or gated |
| --- | --- | --- |
| Core (5) | Home, Agent shell, Playbook, My, Studio Directory | Agent only exposes supported actions, not live AI. |
| Studios (8) | Color preview, Fit, Nutrition demo, Smart Shopping, reference garments in Fit | Body currently supports explicit measurements in Fit, not visual analysis; Face and Style remain unimplemented. Do not simulate analysis of the user's photo. |
| Personal Data (6) | Collection, Experience Log, experience entry in Fit, knowledge entry in Playbook, Fit Privacy/Data | Settings exposes the existing opaque design-system rendering and Fit storage controls; appearance is session-only. |
| Experience Flow (5) | Existing scoped empty, waiting and outcome states in verified routes | Optional start guide links to real first actions and privacy boundaries. Photo permission and progress/result states for real photo analysis depend on approved processing and consent. |
| Intelligence checkpoint | Existing Inbox, Rules, Universe, Decision Studio, Decision History | Remaining intelligence views depend on real data contracts; advance to Milestone 4 after the shared-motion work. |

The optional start guide opens from Home, routes to real Fit, Inbox and Playbook flows, and links to the existing storage controls. It adds no automated popup, tracking, permissions or stored onboarding flag. Settings uses the shared provider for a session-only opaque option and leaves OS preferences intact. Next, audit Milestone 3 shared motion against live reduced-motion changes and record native-only gates separately.

Milestone 3's first shared-motion change replaces the startup-only Reanimated preference snapshot with one live subscription. The browser regression verifies a running Home orb stops and can restart without reload. Existing visual tokens and system controls are unchanged; device performance and new motion engines remain separate.

Milestone 4's local source checkpoint links an Inbox URL to an already registered Fit comparison only when the user-entered URL matches exactly. New or changed links still go through explicit input and confirmation. My Rules distinguishes the optional Decision Studio demo filter from read-only Fit and Nutrition guidelines. A fresh session shows zero enabled demo rules in My Universe; no guideline is counted as a user decision. When that browser path is verified, continue Milestone 5 with user-entered nutrition comparisons and deterministic 100 g/price conversions.

In Milestone 5, the Nutrition screen separates existing fictional examples from a two-product label comparison. Each label explicitly uses either per-100 g or whole-package amounts and takes total grams and package price. The domain validates inputs and normalizes 100 g and 1,000 won values. Changing a label basis clears the two nutrient fields and invalidates past results. The form is not saved, synchronized, scraped or estimated. Browser regression: `python scripts/qa/nutrition-compare.py` against the local SPA export.

The next Cinematic refinement applies shared press feedback to Row and an animated SVG to the explicit Nutrition result, while preserving text and a no-motion state. Continue with key Studio cards, back and navigation feedback only after the same browser checks; never duplicate native iOS controls. Show visual comparisons on meaningful results, not celebratory or decorative feedback on routine actions.

The user prioritized a detailed Fit chart and testing with a real retailer. The review branch verifies the published NOMANUAL size rows through the app, then verifies the shared press response on studio tiles and Fit size/segment choices. Next browser work in the time-box: clarify input preview/errors and provenance, inspect narrow layout and mobile keyboard workflow, then improve meaningful feedback at confirmed fit results. Treat release/device conditions as separate; do not add fictitious automated extraction.
