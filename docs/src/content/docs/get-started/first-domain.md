---
title: Add a sending domain
description: "Add mail.yourdomain to Ownsend; it creates and verifies the DNS records on your zone."
sidebar:
  order: 2
---

Ownsend sends from domains on zones in your Cloudflare account. A subdomain such as `mail.example.com` is the usual choice: it keeps transactional mail's reputation apart from your people's mail on `example.com`.

1. In the dashboard, open **Domains** and add `mail.example.com`. The first-run page offers the same step.
2. Ownsend asks Cloudflare for the records the domain needs (MX, SPF, DKIM and DMARC), adds them to the zone, and verifies them. The domain page shows each record and its state; nothing outside the zone needs touching.
3. When the domain shows **verified**, grant it to an app (**Apps** › your app › **Sending**). An app sends only from the domains granted to it.

Receiving on the same domain is separate: switch it on from the domain page, then add [inbound rules](/docs/run/inbound-rules/) (forward, give to an app, store or drop). See [Inbound](/docs/api/inbound/) for what an app receives.

Removing a domain deletes only the records and settings Ownsend created, and shows you what stays before you confirm.

[Domains and DNS](/docs/run/domains/) has the detail: each record, each stage, and what receiving changes on the zone.
