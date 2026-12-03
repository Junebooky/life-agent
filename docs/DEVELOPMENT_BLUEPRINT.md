# Development blueprint
## Architecture
npm workspaces: apps/mobile (Expo Router), packages/design-system (tokens/primitives), packages/motion (Reanimated), packages/domain (deterministic calculations). Add API, contracts, intelligence, data, fixtures and motion-video workspaces only when needed.
SDK 56 baseline matches the official Expo SDK 56 template; verify install/doctor and lock dependencies before merging. Not a claim of latest SDK.
GlassEffect on supported iOS, neutral gradient fallback on other platforms. System reduced motion and iOS reduced transparency are respected by the initial shared primitives.
## Planned intelligence contracts
Capture contains source type, content reference, capturedAt, consent, status. Evidence contains source URL, extracted facts, units and retrievedAt. Memory items have provenance and status (user-provided, inferred-pending, approved, rejected). Rules have version, enabled, scope, priority, explicit confirmation. Decisions link candidate evidence, applied rule IDs, calculation version, result and feedback.
Use validated JSON schema and component registry (fit comparison, nutrient comparison, color draping, weighted decision, cost per use). Reject unknown component types and invalid units. Show missing data. Domain calculations are deterministic.
## Privacy
Supabase later: per-user RLS, private media buckets, short-lived signed URLs, explicit photo consent, delete/export controls. Server-only credentials. No actual personal data in Git or fixture files. URL fetcher must block private network addresses, redirects and unsupported sources. AI outputs and external content are untrusted data.
## Motion
Reanimated & Haptics initial code. Skia, Rive, Remotion, Three.js and gesture-based advanced experiences later, each gated by compatibility and performance. Remotion is a separate video renderer, not a native interactive runtime. Native builds and web export required.
## Foundation acceptance
Install dependencies, generate lockfile, pass Expo Doctor, TypeScript, domain tests, web export; inspect on iOS and Android. Confirm navigation, accessibility, reduced motion, contrast, keyboard, glass fallback. Before these gates are observed, treat foundation as draft.
