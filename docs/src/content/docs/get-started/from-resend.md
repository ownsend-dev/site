---
title: Coming from Resend
description: "Move an app from Resend to Ownsend by changing the base URL and the key."
sidebar:
  order: 4
---

Ownsend's send API follows Resend's, so an app moves by changing the base URL and the key. Every Ownsend release runs Resend's Node SDK against Ownsend with only those two changed.

1. Install Ownsend and run the first-run page: add `mail.yourdomain` and send the test.
2. Create an app in Ownsend, copy its key, and grant it the sender it uses.
3. Point your code at Ownsend. With Resend's Node SDK: `new Resend(key, { baseUrl: "https://ownsend.yourdomain/api" })`, or set `RESEND_BASE_URL`. Or switch to the [TypeScript](/docs/sdks/typescript/), [Go](/docs/sdks/go/) or [Python](/docs/sdks/python/) SDK.
4. Set the app's webhook if you consumed Resend's events. The event names differ: see [Webhooks](/docs/api/webhooks/).
5. Move suppressed addresses: export them from Resend and add them on Ownsend's Suppressions page.

Anything on `POST /emails` that Ownsend does not support answers `422` with the field named. [Compatibility](/docs/api/compat/) lists what matches and what differs; [Ownsend vs Resend](/vs/resend/) compares the two products.
