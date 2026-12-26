# Patch Up web

Next.js 16 (App Router), React 19, Tailwind 4, shadcn/ui on Base UI, TanStack Query, Motion and LiveKit components.

- `/`: landing page. `/login`, `/onboarding` (name, faith, language: faith picks the verses and quotes people see).
- `/app`: the family. Five-step case wizard (safety, the issue with a voice note, the people, the panel, terms), case workspace with the sitting timeline, scheduling, payment, video room, chat and close.
- `/expert`: psychologists and scholars. Invitations, cases, earnings, profile and documents.
- `/p/<token>`: the other party, no account. `/admin`: verification, cases, users, money, SMS.
- `/dev/sms`: a test phone for the local build.

Each role has its own theme through `<html data-role>`; English and Hindi copy live in `src/content`.

```
npm ci
npm run dev        # expects the API on /api (run behind local-dev's Caddy)
npm run build
```
