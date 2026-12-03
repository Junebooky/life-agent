# Life. engineering rules
- Mobile-first Expo + TypeScript. Keep one design system across iOS, Android and web.
- Apple Cinematic, neutral Liquid Glass primary buttons and floating navigation; never use generic blue or graphite CTA buttons.
- Light 300 headings, regular 400 body, medium 500 only as needed. Preserve readable Korean text and accessible contrast.
- No decorative borders between sections; use whitespace, white surfaces and soft shadows. Focus and semantic outlines are allowed.
- Reuse @life/design-system and @life/motion; no per-screen reinvention of shared controls or hardcoded design colors (domain-specific palettes/data art are exceptions).
- Shared first is mandatory: search @life/design-system and @life/motion before authoring UI; compose their existing components and tokens. If a repeated need is missing, extend the shared source once. Keep the reference hierarchy: neutral translucent surfaces and floating tabs, with color concentrated in the central Life orb and studio artwork.
- Honor reduced motion/transparency. Test native glass on supported iOS and use fallback elsewhere.
- AI must select validated registered components, never execute generated UI code. Compute numeric comparisons in @life/domain.
- Distinguish user facts, inferred preferences and approved rules. Do not silently promote inference to fact.
- No private data, real face images, API keys or credentials in Git. Never put service secrets into mobile bundles.
- Mark fixtures, demo results and unimplemented capabilities clearly. No fake success or analysis progress.
- Work on feature branches, test typecheck/domain/build, report failures. Do not merge untested changes.
- Read docs/MASTER_PLAN.md and docs/DEVELOPMENT_BLUEPRINT.md before expanding scope.

## Sprint protocol
- Before editing, propose a concrete strategy: goal, current evidence, scope, affected components, tradeoffs, acceptance tests, rollout and rollback. Then proceed within the user's authorized scope; do not require repetitive approval unless a material new decision needs it.
- After implementation, report the exact commit, test and deployment results, unverified items, deviations and next strategy. Never present a successful build as visual or native QA.
- Use a preview deployment for design review; preserve main until the release gates and user-facing review are satisfied.

## Native-first controls
- iOS 26+: prefer system SwiftUI glass buttons and system Native Tabs. Keep shared component props and route IDs stable. Do not layer manual press animations or duplicate glass effects on native controls.
- Older iOS: keep system navigation; use accessible adaptive buttons when glass is unavailable. Android/web retain shared adaptive glass components.
- Native imports belong in platform-specific files. Typecheck these explicitly and export native JS bundles in CI. Native export does not prove Xcode compilation or actual Liquid Glass rendering.
- Keep custom motion and rendering focused on Life's orb, comparisons, charts and studio content. Do not force blue or graphite CTA tint.

## Universal quality
- Android and web are first-class targets. Life GlassMaterial is a maintained design renderer, not a temporary fallback. Use layered glass and motion on all adaptive controls; use bounded blur where supported. Never describe simulated optics as actual scene refraction.
- Use platform-native controls (SwiftUI / Jetpack Compose) where they improve interaction; shared API and neutral Life design remain. Verify actual Android hardware independently of iOS. Maintain reduced-motion and opaque appearance options.
- Add new graphic engines incrementally after real-device performance gates. Do not claim native QA or production graphics from bundle exports.

## Optical & intelligence expansion
- Skia runtime effects are opt-in, bounded and isolated. Web CanvasKit loads only on the optical lab; self-host its wasm asset. Keep fallback and do not claim actual scene refraction or measured FPS.
- Session store is the single source for Inbox, Playbook, Rules, Decision and Universe. No real personal records in fixtures; no silent network access. Rules not connected to calculations must be labeled. Use deterministic domain functions for ranking; no recommendation when weights sum to zero.

## Product previews
- Review design in actual Expo React Native routes first, on iOS, Android and Web. Chat sketches are optional and must not be described as the live app. Do not build separate standalone HTML prototypes as the default.
- Photorealistic generated fixture imagery is allowed for visual examples; garment recolor and shape transforms are illustrative, not physically simulated fitting or user body prediction. Never call a fixed example photo an image of the user's garment. Keep dimensions authoritative and sources clear. No real face images in the repository.

## Size Intelligence first
- Prioritize real source measurements, category-specific flat garment dimensions and user-confirmed experience over synthetic garment graphics. Preserve old assets as research only; no try-on or 3D garment renderer in the primary fit flow.
- Explicit cm/in conversion; never infer body circumference from garment width or convert unknown measurement conventions. Missing data blocks ranking; user confirms imported rows. Show tolerances, weights, absolute weighted distance, ties and no-within-range result. No calibrated fit probabilities.
- Experience may become a reference only by explicit user action. No inferred preferences, automatic product scraping, or persistence claims until implemented.

- Measurement-first does not mean text-only: fit analysis must lead with same-scale garment diagrams, overlap/side-by-side and measured guides. Use lightweight animated vectors, mark unmeasured construction details as illustrative, and fall back to numeric analysis for unsupported geometry. No physical fit claim.

## Simple Fit
- Keep the primary purchase flow focused on a favorite garment or explicit body circumference, candidate size and immediate visual comparison. Move optional weighting and experience tools out of the main decision flow; no elaborate garment rendering. Body ease is approximate twice flat garment width minus a separately entered body circumference, never a calibrated fit score or body simulation. Do not populate personal body measurements with fixtures. No new runtime libraries for this refinement.

## Product capture & local fit memory
- Opt-in only local Fit persistence; native SQLite and web localStorage are unencrypted. Do not claim secure account storage or use real sensitive data in preview. Version and validate restored snapshots; provide explicit deletion and handle failures. No server calls. Inbox links pass local record IDs, not URLs in route params. Paste tables only with explicit unit and matching headers/flat conventions; preview then confirm. Never claim AI/OCR or URL extraction until implemented.

## Approved GlassSlider
- All new or existing horizontal numeric sliders must use @life/design-system GlassSlider. This is a range control, not a scroll-view scrollbar or categorical segmented choice. Keep the thin neutral track, restrained filled range, translucent pill thumb, direct drag, fixed 48px hit area and shared optical material. iOS supported glass uses GlassSurface native; Android/Web custom glass is first-class. Respect opaque preference and reduced motion; never add drag lag or decorative bounce. Web keyboard range semantics, native adjustable actions, focus and disabled state are mandatory. No third-party slider skin or screen-local thumb. Verify actual rendering; this is a reconstruction of the approved chat control, not its source implementation.

## Confirmed intelligence records
- Life Lens reads only explicit labelled pasted text; reject ambiguous or unsupported prices. No automatic browsing, OCR, inference or unverified AI claim. User reviews and edits before saving; pass local record IDs across routes. Confirmed product data and memory records remain session-only until secure persistence exists.
- Life Memory distinguishes user-declared fact/preference/experience. Review then explicit approval; source pointer, confirmation timestamp, edit/delete. General text is reference-only, not executable rules. Numeric purchase preferences are explicitly applied by the user; never auto-apply or assume a saved preference is a current fact. Preserve GlassSlider as the only numeric range component.
