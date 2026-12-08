# DRAFT — Phase 2 Frontend interview slides

> This is a clearly labelled draft replacement. The original slide deck was not present in the repository, so this file must be merged into the team's official deck after the real integrated URL and QA evidence are available.

## 1. Product flow

Class Swap MVP separates the user journey into:

- **Trước đăng ký:** prepare backup classes in the Lịch dự phòng flow.
- **Sau đăng ký:** review a class-swap match, consent independently, and coordinate a time without automated QLĐT actions.

## 2. Frontend delivered in `feat/phase2-frontend`

- Home navigation with stable onboarding anchors: `home-combo`, `home-swap`, `wishes`, and `onboarding-replay`; combo-owned `class-code-copy` is reserved for Thắng's module.
- Demo session selector for users A, B, and an outsider, using the contract session endpoints.
- Match list/detail UI with actor-specific states: Chờ bạn đồng ý, Chờ đối phương, Đã đồng ý, Đã chốt giờ, and Đã từ chối.
- Consent actions with loading/disabled states and Vietnamese errors.
- Contact section rendered only when the API supplies contact after both consents.
- Time selection using ISO 8601 with `+07:00`, server-refresh on conflict, and QLĐT coordination guidance.
- Development-only mock transport gated by `NEXT_PUBLIC_USE_MOCK_API`; production does not silently fall back to mock data.

## 3. Evidence available now

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm test` — 2 tests passed.
- `npm run build` — passed.
- `E2E_MOCK_API=true npx playwright test --workers=1` — 2 tests passed, including A/B contact gating and scheduling guidance.

## 4. Required before publishing the official deck

- Replace this draft with screenshots from the integrated deployed URL after backend/API merge.
- Run the interview script on desktop and 375px mobile.
- Attach sanitized QA evidence from Thắng and final retest status for #17/#18.
- Do not use real personal data in screenshots.
