---
title: Inbound rules
description: "How Ownsend decides what happens to mail a domain receives: rules, the four actions, forwarding destinations, delivery to an app, and how long mail is kept."
sidebar:
  order: 2
---

Once a domain [receives](/docs/run/domains/#receiving), its rules decide what happens to each message. They are on **Domains** › the domain › **Rules**. What an app then gets, by webhook or over the API, is on the [Inbound](/docs/api/inbound/) reference page. The guide [Cloudflare Email Routing to a webhook](/guides/cloudflare-email-routing-to-webhook/) shows what this takes on Cloudflare without Ownsend.

## How a message is matched

Rules are an ordered list, and the first one that matches decides: nothing after it runs. A rule matches on:

- **The address.** The part before the `@` of the address the mail was sent to, exactly (`billing`) or with one `*` at the start or the end (`support-*`). Upper and lower case are the same; `billing+x` is not `billing`.
- **The sender,** optionally: full addresses or whole domains written `@example.com`.
- **The size,** optionally: a message larger than the rule's limit skips the rule and goes on to the next.

Mail that no rule matches follows the **domain default**, the pinned row at the top: forward to the owner (the default for a new domain), store, or drop.

Changes are staged. Adding, editing, reordering and turning rules off take effect together when you press **Save**, which shows what the changes will do first. A domain has up to 50 rules.

## The four actions

| Action | What happens |
|----|----|
| **Forward** | Cloudflare forwards the original message to one address. Ownsend keeps the envelope, subject and headers, not the content. |
| **App** | The message is stored and belongs to that app: it is posted to the app's webhook as `inbound.received` if the app has one, and the app can read it over the API either way. |
| **Store** | The message is stored for you to read in the dashboard. No app sees it. |
| **Drop** | The message is discarded. The sender is not told. |

Every message gets a line in the Log whatever happened to it, with the sender, the recipient, the subject, the rule that decided and the outcome. When the same message is delivered a second time within seven days (same sender, recipient and Message-ID), Ownsend records it and does nothing else.

Ownsend turns a message away in two cases only, and the sender's server reports it to the sender: the message is larger than the size limit in Settings (25 MB at most), or it is addressed to a name on the zone that is not one of Ownsend's domains.

## Forwarding

A forward goes to a destination address verified in Cloudflare Email Routing. Destinations belong to your Cloudflare account and are shared by all your domains. To add one, choose **Add a destination…** in the rule's **Forward to** list: Cloudflare emails a verification link to the address, and it can be picked once the link has been clicked. Destinations are removed in Cloudflare's dashboard.

If a forward fails because the destination is not verified any more, the message is not lost: Ownsend stores it, marks it as a failed forward and [alerts you](/docs/run/alerts/).

## Delivering to an app

Any active app can be a rule's target, with or without a webhook.

- With a webhook, the app receives `inbound.received`, retried over the following day like any other event. Attachment links in the event work without a key and expire 15 minutes after each delivery attempt.
- Without one, or later, the app lists and reads its messages with its key: see [Inbound](/docs/api/inbound/). An app only ever sees the messages its rules gave it.

Archiving an app turns its rules off, and unarchiving turns them back on where the domain is still there.

## What is kept, and for how long

A stored message is kept whole: the original, its parsed text and HTML, and up to 100 attachments. It is deleted after the time set in Settings › Retention › Inbound store, 30 days by default and from 1 to 90. After that the app gets `404` for it. Lengthening the setting applies to the mail that comes next; shortening it also applies to what is already stored, at the next daily run.

The event posted to an app's webhook carries the message's text and HTML, and is kept with the delivery so that it can be replayed. It is deleted with the message: after that, the delivery is gone from the app's Webhook tab and cannot be replayed.

When a message cannot be parsed, Ownsend keeps the original only and marks it `parsed: false`; it can still be downloaded.

## Authentication results

Ownsend records what Cloudflare concluded about each message's SPF, DKIM and DMARC, shows it in the Log and passes it to the app in the `auth` field. It does not filter on them and does not score spam: a rule's target receives the message either way, and your app decides what to trust.

A message that comes back from one of Ownsend's own bounce addresses is discarded, so that a bounce cannot loop.

## For agents

[Owner agents](/docs/mcp/owner/) read and write the same rules with `get_domain_rules` and `put_domain_rules`, manage destinations with `list_destinations` and `add_destination`, and switch receiving with `set_domain_receiving`.
