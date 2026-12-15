---
title: Authentication
description: "Authenticate with an app's Bearer key: the key's format, rotation with a grace period, revoking, and the 401 errors."
sidebar:
  order: 1
---

Bearer keys, one app each.

Send the key in the `Authorization` header: `Authorization: Bearer os_live_…`. Keys look like `os_live_`, eight hex characters (the prefix the dashboard shows), an underscore, then 43 URL-safe base64 characters. Keys created before Ownsend 0.1.35 start `cr_live_` (or `cr_test_`) and keep working unchanged. A key belongs to exactly one app and is shown once, when it is created in the dashboard.

Rotating a key in the dashboard mints a new one and keeps the old one working for a grace period of 0 to 72 hours that you choose; after that the old key answers `401 invalid_api_key`. Revoking is immediate. Ownsend never says which part of a key failed: a missing header is `missing_api_key`, everything else (malformed, unknown, revoked, grace over, archived app) is `invalid_api_key`.
