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

## Master Plan 3: live reduced-motion preference
The shared provider subscribes to one web media query or one native accessibility event. The app's orb, press feedback, tab indicator, optical highlight, number/bar and Fit diagram components read that live preference. They snap to the relevant resting or data state instead of continuing animation when reduction is enabled. Native iOS system controls stay system-owned. In Chromium, a regression test switches the preference while Home is mounted, checks the actual orb transform, and repeats with each startup preference. Native event delivery and real-device performance still require separate QA.

The shared Row uses the existing press spring with a subtle 0.985 scale; the press target stays fixed and reduced-motion resets any in-flight scale. Nutrition displays a two-value animated SVG result driven by the actual normalized protein values and retains readable text for every value. The animation respects live system motion preferences, doesn't signal a general health recommendation, and doesn't require a new engine. Where native controls already provide system feedback, don't layer this on top.

### Fit garment detail
The Fit SVG now uses a smoother collar, illustrative neckline, cuff/hem stitches (or trouser seams), and a consistent shared material palette. The candidate silhouette, construction lines, and measurement endpoints interpolate together when a size changes. Reduced motion snaps them directly to the exact new geometry. Both comparison modes use one shared scale and show accessible numeric deltas separately. Styling never changes the deterministic ranking or measured anchors, and the design does not represent the retailer's actual pattern or the user's worn fit.

Studio cards, Fit category and size choices, and shared segmented choices now compose CinematicPressable. It keeps the button's hit area and focus geometry fixed while scaling only the painted panel. Default and compact controls use the shared press timing and spring. Keyboard activation and pressed state remain available on web, and reducing motion keeps the surface still. Native system glass controls are not wrapped or changed.

Selecting a measured comparison tile emphasizes just its guide while fading nearby marks, making the diagram easier to read at narrow widths. Selecting it again restores all guides. Side-by-side comparison shows the selected guide on both pieces without changing scale. Measurements that cannot be graphed, such as shirt neck circumference, remain numeric-only. The browser fixtures cover pointer and keyboard selection, switching modes and a reduced-motion device.
