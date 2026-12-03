# Sprint 04 — Universal Glass & Cinematic Experience
## Goal
iOS native glass where supported; Android and web are first-class product targets, not inferior versions. Preserve shared API, neutral light typography, borderless content, and accessibility.
## Implemented scope
- Life GlassMaterial: multi-layer gradients, highlight, rim and depth, web/iOS backdrop blur via expo-blur. Android 12+ floating controls blur a dedicated noninteractive decorative material target; not a capture of scrolling screen content. Older Android and normal Android buttons use layered optics without blur. Avoid screen-wide target/gesture interference.
- Shared animated floating indicator and spring press feedback; native iOS buttons/tabs remain untouched.
- State-driven Orb and shaded SVG studio art (not photorealistic 3D assets).
- LivingNumber throttled to ~30 updates/sec and AnimatedBar; deterministic nutrition and fit calculations unchanged. Reduced-motion respected.
- NativeSheet and PlatformPicker on iOS/Android using Expo UI SwiftUI/Compose, web counterpart. Playground exercises both, plus forced custom glass and reduced transparency. Preference toggles are scoped to the playground, not persistent global settings.
## QA gates / tradeoffs
CI: install, TS, domain tests, export web and native JS; still need lockfile, doctor, Xcode/Gradle build and actual devices. Verify Android 12+ vs older versions, navigation, scroll, VoiceOver/TalkBack, large type, contrast, reduced motion and transparency. Check native sheet dismissal, keyboard, picker, widths and tab indicator. Target smooth 60 fps on mid-range Android, measure before adding shader/refraction.
No production release. Roll back to 2614b362376206dcbbc7f1ebe28194a782ea0d7e if needed. Actual scene refraction, real assets, Skia/Rive/Remotion, native menus/navigation detail and 53 screen expansion remain future work. No AI claims.
References: https://docs.expo.dev/versions/v56.0.0/sdk/blur-view/ ; https://docs.expo.dev/versions/v56.0.0/sdk/ui/universal/bottomsheet/ ; https://docs.expo.dev/versions/v56.0.0/sdk/ui/drop-in-replacements/picker/

Follow-up: adaptive controls have animated specular press highlights (disabled with reduced motion/transparency) and consistent vector navigation icons. Native iOS controls continue to own their own interactions.
