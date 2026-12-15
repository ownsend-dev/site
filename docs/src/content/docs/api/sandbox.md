---
title: Sandbox keys
description: "Sandbox keys (os_test_) for staging and CI: a send is checked, logged and reported to the webhook like a live one, but reaches nobody and uses no budget."
sidebar:
  order: 2
---

For staging and CI: send for real, reach nobody.

A sandbox key starts with `os_test_` (choose Sandbox when creating a key on the app's Keys tab, or `mode: "test"` with the owner tool `create_key`). Every API and MCP call works with it, and an email sent with it is checked exactly like one sent with a live key: the from domain and the app's grant, the request's fields, the recipient allow-list, the suppression list, the per-minute limit. Then it is recorded, but never handed to Cloudflare:

- The answer is the usual `{ id, message_id }`; the message id ends in `@sandbox.ownsend.invalid`.
- Every recipient is recorded as `delivered` (a suppressed one as `suppressed`), and the app's webhook receives the same events as for a live send.
- It is not charged to the daily budget, so a test run never uses up production's allowance.
- `GET /api/emails/{id}` answers `"sandbox": true`. The dashboard's Log tags it Sandbox and can show only sandbox emails or hide them.
- Scheduled sends and batches made with a sandbox key behave the same way.
- A sandbox key and a live key never answer for each other: the same body or `Idempotency-Key` sent with each is two emails.
- Sandbox emails are deleted after 7 days (sooner when the metadata retention is shorter).

Rotating a sandbox key gives a sandbox key. Inbound mail does not depend on the key: an app reads its inbound messages with either.
