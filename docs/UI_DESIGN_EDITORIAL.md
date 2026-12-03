# Life. — Personal Editorial

A mobile-first visual design for the existing Custom-Me app. The app routes are the interactive design proof; this specification, not a parallel prototype, defines their UI.

| Surface | Visual hierarchy and behavior |
|---|---|
| Home | Life. masthead and one pale-violet hero: ask a question. Then four equally weighted comparison studios, followed by a quieter utilities group. |
| Agent | One question field, one primary action, and clear notice that routing is a demo. Direct launchers remain available without entering a question. |
| Playbook | One add form, live count from the existing session, and a real empty state. Rules stay separately accessible. |
| My | Identity and storage first, then records and settings. Never imply an account, cloud sync, or biometric data. |
| Studio / detail | Compact chevron back control; consistent section labels, titles, and backgrounds. Fit leads with the decision visual; editing and raw details are secondary. |
| Diagnostic routes | Inherit shared surfaces and controls. Existing optics/component demos stay functional and are not promoted to first-run actions. |

## Visual tokens and constraints
- Pearl canvas, white surfaces, ink text and misty violet; reserve accent for navigation and a single hero. No decorative rules or heavy elevation.
- Apple-inspired neutral glass remains the primary action material. iOS keeps system Native Tabs; Android and web keep the shared adaptive tab bar.
- Minimum 44 pt interactive targets. Text, selected states, real labels and SVG chevrons do not rely on unsupported font glyphs or only on color.
- Desktop centers the same column; four studio cards line up where width allows. Narrow screens use two cards per row.
- No changes to routes, data schemas, calculations, persistence, privacy scope, or service integration.
- Verify domain tests, typecheck, web and native JavaScript exports, mobile and desktop browser navigation and Fit storage flows. Real-device QA and production authorization are separate gates.
- Rollback: revert this presentation-only commit, leaving the prior Fit comparison change intact.
