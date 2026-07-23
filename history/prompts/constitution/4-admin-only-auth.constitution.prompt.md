---
id: 4
title: admin-only-auth
stage: constitution
date: 2026-07-17
surface: agent
model: oc/deepseek-v4-flash-free
feature: none
branch: master
user: Mrkhan9914626
command: "For now there will be no login/signup feature for users, Only Admin will have login endpoint"
labels: [constitution, amendment, auth, admin-only, anonymous-customers]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - N/A (constitution amendment — no tests)
---

## Prompt

For now there will be no login/signup feature for users, Only Admin will have login endpoint

## Response snapshot

Updated constitution to reflect admin-only authentication model:

**Principle V (UX):** Clarified the frontend serves anonymous customers — no sign-up/login flows in the UI.

**Principle IV (Domain):** Added user registration/accounts to "Out of scope for v1" alongside payments.

**Principle VI (Security) — Rewritten:**
- Explicitly states there is NO customer registration/login in v1
- Customers are anonymous — identified by session/cart ID only
- Only `POST /api/admin/login` exists as an auth endpoint
- Email/name collected only at checkout (for shipping), encrypted at rest
- Read endpoints (catalog, cart) are public; write endpoints (products, orders, inventory) require admin JWT
- Attack surface rationale: near-zero for customers since no accounts exist

**Tech Stack:** Auth line updated to "Admin-only JWT. No customer auth in v1."

**Testing:** 100% coverage required for "admin auth" (not generic "auth").

**Version bump:** 1.2.0 → 1.3.0 (MINOR — materially expanded guidance)

## Outcome

- ✅ Impact: Constitution now accurately describes an anonymous-customer model with admin-only authentication — much simpler security posture and no customer account overhead.
- 🧪 Tests: N/A.
- 📁 Files: 1 modified (`.specify/memory/constitution.md`).
- 🔁 Next prompts: First feature spec (product catalog browsing is the natural starting point).
- 🧠 Reflection: This is a smart simplification for v1. No user accounts means no password resets, no email verification, no profile management, no session juggling for customers. The entire auth surface is one login endpoint for the admin panel. Huge reduction in complexity.

## Evaluation notes (flywheel)

- Failure modes observed: None.
- Graders run and results (PASS/FAIL): N/A.
- Prompt variant (if applicable): N/A.
- Next experiment (smallest change to try): N/A.
