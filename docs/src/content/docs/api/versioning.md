---
title: Versioning
description: "How the API is versioned: api_version on webhook payloads, and what may change without a new one."
sidebar:
  order: 12
---

Webhook payloads carry `api_version`, currently `2026-12-01`. It changes only when a payload's shape changes incompatibly. Request and response shapes on `/api/emails` are not versioned by header; new fields may be added to responses, and fields are never removed or renamed without a new `api_version`. The Worker's own build is reported by `GET /healthz` as `version` and in the webhook `User-Agent`.
