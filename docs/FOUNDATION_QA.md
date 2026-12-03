# Sprint 02 — Foundation QA and preview
## Strategy
Validate the exact foundation commit before expanding the UI. Deploy the same Expo web build from the workspace root to a preview environment, not production. SPA rewrites support direct routes and browser refresh. Preserve native-first design and the four tabs. Do not connect real personal data or secrets.
## Evidence
- GitHub Actions run 47084377991, commit 01f61158938d1894559c34c71387d678d19c7387: install, 4 domain tests, TypeScript, Expo web export all passed.
- Export: apps/mobile/dist, single-page app, approximately 1.9 MB JavaScript bundle (reported uncompressed by Metro).
## Review gates
- [ ] Preview deployment READY, exact commit confirmed.
- [ ] Home -> each studio -> back; each bottom tab; refresh and direct links.
- [ ] Fit size changes all four dimensions; nutrition sorting and units match deterministic calculations; color selection visibly changes shirt; playbook add/remove.
- [ ] 320/390/430px mobile widths and desktop; keyboard, safe areas, no clipped cards or overlap.
- [ ] Typography 300/400, no decorative borders, neutral glass CTA, no blue/graphite primary; actual native glass on supported devices separately.
- [ ] Reduced motion/transparency, focus, accessible labels and contrast.
- [ ] Reproducible lockfile and Expo Doctor; native iOS/Android testing.
## Next
Design-system polish after actual screen review. Expand original 24 screens first, then remaining logical screens. Use fixture data only until privacy and backend gates are passed.
