---
title: Compatibility
description: "Which parts of Resend's REST API Ownsend matches, so Resend's SDKs work with the base URL changed, and what differs."
sidebar:
  order: 11
---

Ownsend speaks the subset of Resend's REST API that transactional sending uses, so Resend's SDKs work with the base URL changed to `https://ownsend.example.com/api`.

### What matches

- `POST /emails/batch` with up to 100 emails, strict and permissive validation (`x-batch-validation`), no attachments, ids in request order, sent from a queue after the reply as on Resend.
- `POST /emails` with the same field names (`from`, `to`, `cc`, `bcc`, `reply_to`, `subject`, `html`, `text`, `headers`, `attachments`, `tags`, `scheduled_at`, `template`) and the `{ "id" }` reply.
- Scheduled sends: `scheduled_at` in ISO 8601 or words, up to 30 days ahead; `PATCH /emails/{id}` and `POST /emails/{id}/cancel`; `last_event` `scheduled` and `canceled`.
- `Idempotency-Key` header, 24 hour memory, `Idempotent-Replayed: true` on a replay, the same 409 names for a body mismatch and a concurrent request.
- `GET /emails/{id}` with `object`, `id`, `from`, `to`, `cc`, `bcc`, `reply_to`, `subject`, `html`, `text`, `created_at`, `last_event`, `scheduled_at`.
- The error envelope `{ statusCode, name, message }` and the names `missing_api_key`, `invalid_api_key`, `validation_error`, `invalid_parameter`, `not_found`, `rate_limit_exceeded`, `daily_quota_exceeded`, `invalid_idempotent_request`, `concurrent_idempotent_requests`, `internal_error`.

### What differs

- Keys are `os_live_…`, not `re_…`. Ownsend answers `invalid_api_key` for every bad key and never `restricted_api_key`.
- `reply_to` takes one address; unknown fields are rejected rather than ignored. Headers are limited to `X-*` and Cloudflare's allowlist.
- Hard limits: 50 recipients, 32 attachments, 25 MiB per message, 10 tags.
- A send Cloudflare did not answer returns `202 { id, status: "unknown" }` instead of an error.
- Ownsend-only errors: `app_paused`, `forbidden_sender`, `recipient_not_allowed`, `idempotent_request_rejected`, `all_recipients_suppressed`, `provider_quota_exceeded`, `provider_error`, `sending_disabled`, `storage_full`.
- `GET /emails/{id}` adds the `ownsend` object with per-recipient status, and returns `html` and `text` only while the app retains bodies. `last_event` may be `unknown`.
- Webhooks are signed with `Ownsend-Signature` (HMAC-SHA256 over `t.body`), not Svix headers, and carry one recipient per event. There are no `email.opened` or `email.clicked` events; `inbound.received` is Ownsend's. There is no `email.scheduled` event.
- `scheduled_at` in words reads the forms listed under [Schedule an email](/docs/api/schedule/); a time without a zone is UTC.
- Templates are written in the dashboard or by owner agents, not with `/api/templates` and an app key. Values are HTML-escaped in the HTML body.
- Everything else under `/api/*` (domains, templates, audiences, broadcasts, contacts) is `404 not_found`.
