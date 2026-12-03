# Sprint 03 — Native First Design System Pro
## Scope
Use native SwiftUI glass button when available, native iOS tabs with SF Symbols, shared adaptive fallback everywhere else. Preserve four route IDs, light typography, neutral colors and borderless content. No new studios or backend in this change.
## Strategy
- SDK 56 Expo UI ~56.0.26, regular glass button style rather than tinted glassProminent. Host uses native Dynamic Type. System button handles press; no extra animated wrapper. Existing reduce-transparency path stays in the shared wrapper. Platform module keeps SwiftUI out of web/Android bundles.
- iOS Native Tabs uses neutral tint and system background. Older iOS receives its system tab UI, not forced Liquid Glass. Android/web continue using the common GlassTabBar. Shared tab metadata prevents divergence.
- Rollback: revert this commit to the prior verified foundation; do not merge before QA.
## Gates
- Install, domain tests, strict TS including iOS source, Expo web export, iOS/Android JS bundle export.
- Actual iPhone with iOS 26 and Xcode 26 compatible development build: check native button width, Dynamic Type, contrast, disabled behavior, repeated presses, scroll and tab navigation, Reduce Transparency, VoiceOver; repeat on older iOS.
- Web/Android verify adaptive fallback, navigation, responsive spacing and all existing studios. Native export is not a native build or device test.
- Follow-up: native navigation headers/sheets/menus/pickers; optional adaptive blur/refraction, animated fallback indicator and richer studio assets after runtime QA.
## References
https://docs.expo.dev/versions/v56.0.0/sdk/ui/swift-ui/button/
https://docs.expo.dev/versions/v56.0.0/sdk/ui/swift-ui/host/
https://docs.expo.dev/versions/v56.0.0/sdk/router/native-tabs/
