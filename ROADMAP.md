# PiFix Development Roadmap — Checklist

Tracked backlog for the 60M+ community roadmap. Check items off as they ship.
Estimates are engineering hours unless noted.

## Phase 0 — Quick Wins (Week 1)

- [x] `/help` — static command list + descriptions (1 hr)
- [x] `/settings` — inline language picker widget, persists to profile (2 hrs)
- [x] `/scam` — scam-prevention checklist, localized th/en/vi (3 hrs)
- [x] `/kyb` — KYB-verified exchange info + official link (4 hrs)
- [x] `/report` — inline issue form → `/api/report` → ticket id (6 hrs)

> Shipped: commands resolve on-device (no AI round-trip), consistent avatars,
> stored in `lib/commands.ts`, `components/pifix/command-widgets.tsx`,
> `hooks/use-chatbot.ts`, `app/api/report/route.ts`.

## Phase 1 — Technical Foundation (Weeks 1–4)

- [ ] Rate limiting on chat + report endpoints (S)
- [ ] Request logging (structured, with latency + status) (S)
- [ ] Cache layer for repeated/common questions (M)
- [ ] Streaming responses for AI replies (M)
- [ ] Unit test coverage >80%, enforced via CI gate on new code (ongoing)

## Phase 2 — UX/UI (Weeks 3–6)

- [ ] Copy button on bot messages (XS)
- [ ] Dark mode toggle (S)
- [ ] Collapse/expand for long responses (S)
- [ ] Mobile-first audit + fixes across all screens (M–L)
- [ ] Clickable citations (depends on streaming shipping first) (M)

## Phase 3 — Localization (Weeks 2–8, parallel)

- [ ] Externalize all strings into i18n keys (prerequisite, do first) (M)
- [ ] Bahasa Indonesia
- [ ] Tiếng Việt (base already exists — expand coverage)
- [ ] Filipino
- [ ] Português

## Phase 4 — Content Quality (ongoing, starts Week 1)

- [ ] Concise-answer length guideline in system prompt
- [ ] Real-life examples required for high-traffic topics
- [ ] Facts vs. opinions separated structurally in responses
- [ ] Elderly-friendly language target (Grade 6–8 reading level)
- [ ] Emoji cap (max 1 per response) enforced in prompt + content lint

## Risks to Watch

- Test coverage must be a CI-enforced ratchet, not a one-time sprint.
- Don't build clickable citations before streaming — response shape changes.
- Rate limiting should ship before any traffic-driving launch (e.g. localization).
- Localization needs native-speaker QA gates — quality over speed at 60M scale.
