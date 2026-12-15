---
title: Errors
description: "Every API error by HTTP status and name, and when each is returned."
sidebar:
  order: 10
---

Every error is `{ "statusCode", "name", "message" }` with the HTTP status equal to `statusCode`. Match on `name`; `message` is for people.

| Status | name | When |
|----|----|----|
| 400 | `invalid_parameter` | The body is not a JSON object. |
| 400 | `invalid_idempotency_key` | `Idempotency-Key` is empty or longer than 256 characters. |
| 401 | `missing_api_key` | No `Authorization` header. |
| 401 | `invalid_api_key` | Malformed, unknown, revoked, past its grace period, or the app is archived. |
| 403 | `app_paused` | The owner paused the app. Nothing was sent. |
| 403 | `forbidden_sender` | `from` is on a domain not granted to the app, or the domain is not ready for sending yet. |
| 403 | `recipient_not_allowed` | A recipient is outside the app's allowed-recipients list. |
| 404 | `not_found` | No such email for this app, or no such route. |
| 409 | `invalid_idempotent_request` | Same `Idempotency-Key`, different body. |
| 409 | `concurrent_idempotent_requests` | The first request with this key is still in flight. Retry shortly. |
| 409 | `idempotent_request_rejected` | The first request with this key was not admitted. Use a new key. |
| 422 | `validation_error` | A field failed validation, an attachment `path` could not be fetched, or the message is too large. The message names the field. |
| 422 | `all_recipients_suppressed` | Every recipient is on the suppression list. |
| 429 | `daily_quota_exceeded` | The app's daily recipient budget (UTC day) is used up. |
| 429 | `rate_limit_exceeded` | The app's per-minute burst limit is reached. `Retry-After` says when the minute turns. |
| 429 | `provider_quota_exceeded` | Cloudflare is rate limiting the account. `Retry-After: 60`. |
| 502 | `provider_error` | Cloudflare refused the send for a reason Ownsend does not map; the message carries Cloudflare's code. Also replayed for a key whose first attempt failed at Cloudflare. |
| 503 | `sending_disabled` | The owner switched sending off. |
| 503 | `storage_full` | Ownsend's database hit its growth guard; sends resume when retention frees space. |
| 500 | `internal_error` | Unexpected failure. Quote `X-Ownsend-Request-Id` when reporting it. |

Budget and burst are charged only when a message is admitted; a refused or failed send refunds the budget. A burst slot is given back only when the request was not admitted after all: it lost an idempotency race, the key, the app or the domain changed while it was being admitted, or a strict batch was rolled back. An email that was admitted and fails later keeps its slot.
