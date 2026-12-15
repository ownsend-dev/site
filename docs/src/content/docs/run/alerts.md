---
title: Alerts
description: "What Ownsend alerts the owner about, by email and by a signed webhook, and the alert webhook's payload."
sidebar:
  order: 5
---

Ownsend tells the owner when something needs attention: by email, and by a signed webhook if you set one.

An alert opens when Ownsend sees a problem and resolves on its own when the problem is gone; the dashboard shows the open ones on Overview and their history in Settings › Data › Alerts. Each alert sends one notice when it opens and one when it resolves. If the same alert opens again within the cooldown (6 hours by default), it opens quietly.

| Kind | Opens when |
|----|----|
| `bounce_rate` | An app's or a domain's bounce rate over the last hour passes the threshold (5 % by default), with at least the minimum number of recipients. |
| `complaint_rate` | The complaint rate over 24 hours passes the threshold (0.3 % by default, what mailbox providers ask for). |
| `domain_failed` | Adding a domain stopped, or a domain that could send cannot any more (DNS changed, the drop flag turned off). |
| `events_silent` | Cloudflare sent no delivery events for a domain for an hour after a send. |
| `token_failed` | Cloudflare refused Ownsend's API token. |
| `forward_failed` | Forwarding an inbound message failed. |
| `webhook_failing` | An app's webhook has deliveries retrying or given up. |
| `budget_near` | An app has used a share of today's daily budget (80 % by default). |
| `key_grace` | A rotated key was used in the last 24 hours and stops working within 24 hours: the app has not switched to the new one. |
| `db_size` | Ownsend's database is getting large. |

In Settings › Data › Alerts you choose the thresholds, the email address, the kinds you are told about (an unticked kind still shows in the dashboard), and quiet hours in your time zone: notices wait and go out afterwards, three or more as one digest email. **Send a test alert** tries each channel. [Owner agents](/docs/mcp/owner/) have the same with `get_alert_settings`, `set_alert_settings` and `test_alerts`.

## Alert webhook

Email goes through Ownsend's own sending, so a problem with sending can delay it. The webhook does not depend on it: set one too. It takes the same URLs as an app webhook. Saving the first URL issues a signing secret, shown once; requests carry `Ownsend-Signature`, verified exactly as for [app webhooks](/docs/api/webhooks/#signature-verification), and `Ownsend-Event-Id`. A Slack or Discord incoming webhook URL works as it is: Slack shows `text`, Discord shows `content`. A failing endpoint is tried again every 15 minutes for 24 hours.

```json title="Alert webhook"
{
  "type": "alert.opened",
  "created_at": "2026-12-11T02:30:39.670Z",
  "text": "Ownsend alert: shop: bounce rate 7.5 % over the last hour (3 of 40 recipients) https://ownsend.example.com/app/apps/app_01…",
  "content": "Ownsend alert: shop: bounce rate 7.5 % over the last hour (3 of 40 recipients) https://ownsend.example.com/app/apps/app_01…",
  "data": {
    "id": "al_01…", "kind": "bounce_rate", "scope": "app:app_01…", "state": "open",
    "opened_at": "2026-12-11T02:30:39.670Z", "resolved_at": null,
    "text": "shop: bounce rate 7.5 % over the last hour (3 of 40 recipients)",
    "link": "https://ownsend.example.com/app/apps/app_01…", "ownsend": "ownsend.example.com"
  }
}
```

`type` is `alert.opened`, `alert.resolved` or `alert.test`. Payloads carry no secrets, addresses beyond what the alert names, or message content.
