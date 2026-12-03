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

## Shared-first review: Studio Directory and browser checks

Home → 전체 보기 opens the Studio Directory. Home and Directory use the same studio registry and shared cards. Only the four existing studio routes are listed; their demo and input limits are unchanged.

- Chromium at 320, 390, 430 and 1366 CSS px: all four studio entries, each return to Directory, Directory return to Home, direct Directory entry, the four tabs' selected state, and no Directory viewport overflow.
- Desktop keyboard: Tab reaches the studio entry with a visible outline; Enter opens it; Tab and Enter activate the shared Back control. The exported HTML sets Korean as the document language and includes main/navigation landmarks.
- Simulated web preferences: reduced motion was active during the navigation smoke checks. Changing reduced transparency live switches Home's frosted card to solid. This does not replace a native accessibility review.
- axe-core found no automated violations across 13 initial route views; this is not a manual screen-reader or complete WCAG evaluation.
- The separate Inbox → Fit / Playbook → Decision browser regression passed again. Native Liquid Glass, CPU/memory, safe area and system keyboard behavior still require physical devices; the known Hermes regression remains a release blocker.

With the Expo web export behind a local SPA fallback, run `python scripts/qa/studio-directory.py --base-url http://127.0.0.1:8756 --axe /path/to/axe.min.js`. The axe script is optional. These synthetic checks require Python Playwright and Chromium but add no application dependencies. Revert the Directory/review change if navigation regresses; no route IDs, stored records, or service settings are migrated.
