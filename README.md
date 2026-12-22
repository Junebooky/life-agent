# Life. — life-agent

Personal Intelligence for better everyday choices.

## Life Intelligence (preview)

Expo Router + React Native + TypeScript. Shared Liquid Glass UI, light typography, borderless surfaces, ambient motion, four tabs, a component playground and fixture-driven fit, color and nutrition demos.

## Run locally
Requires Node 22.13+ and npm.

```sh
npm ci
npm run web
# or: npm start
npm run typecheck
npm test
npm run build
```

Run Expo Doctor from apps/mobile and verify the Expo-compatible dependencies before committing the generated lockfile. Use a compatible development build for native testing.

## What works in this preview

- In Smart Shopping, type or paste KRW amounts such as `59,000원`. Save two decisions and open 선택 기록 to compare each estimate or try the same use count for both. Changing the slider leaves the saved records intact. Only total cost and use count determine this comparison.
- Purchases, Lens and Memory are session-only. Fit can opt into unencrypted on-device storage. There is no account sync, external product fetching or AI service.
- On Vercel, Settings → 웹 서버 연결 runs an optional same-origin `GET /api/health` check. The server compares two fixed examples and reports JSON. No user records are sent. The static Expo server alone does not host this endpoint. Test the handler locally with `npm test`.
- For web regression checks, build the app, run `python scripts/qa/serve-web.py` and run `python scripts/qa/purchase-comparison.py` with Playwright and Chromium installed. The browser test simulates both HTML and JSON responses. Verify the deployed endpoint separately.


See [Master Plan](docs/MASTER_PLAN.md), [Development Blueprint](docs/DEVELOPMENT_BLUEPRINT.md) and [AGENTS.md](AGENTS.md).
