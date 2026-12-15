---
title: Apps, keys and budgets
description: "How apps separate what sends through Ownsend: grants, keys and rotation, the daily budget, pausing and archiving."
sidebar:
  order: 3
---

An app is one thing that sends: a service, a site, a staging copy. Each app has its own keys, the domains it may send from, a budget and a webhook, so one of them can be limited, paused or cut off without touching the others. Everything here is on **Apps** › the app, and [owner agents](/docs/mcp/owner/) have the same as tools.

Creating an app takes a name and at least one domain, and shows its first key. The name is 1 to 64 characters (letters, digits, space, dot, underscore, dash, starting with a letter or a digit). It cannot be one another app has, archived ones included, and cannot be changed afterwards.

The **system app**, listed first, is Ownsend's own: it sends alerts, template tests and the check message of a new domain. It has no key, may send from every domain that can send, has no budget, and cannot be edited, paused or archived.

## Grants

A grant lets an app send from one domain. The `from` address must be on a granted domain exactly: a grant on `mail.example.com` does not cover `eu.mail.example.com`. A send from anywhere else answers `403 forbidden_sender`.

Removing an app's last grant pauses it. A domain cannot be removed while one of your apps still holds a grant on it.

## Keys

An app has as many keys as you like, each with an optional name to tell them apart. A key is shown once, when it is created: Ownsend stores only its hash and the prefix you see in the list. The list also shows when each key was last used.

There are two kinds. A live key (`os_live_…`) sends. A [sandbox key](/docs/api/sandbox/) (`os_test_…`) goes through every check and is logged, but nothing is delivered and nothing is charged to the budget.

**Rotate** makes a new key of the same kind and keeps the old one working for a grace period you choose, from none to 72 hours, so you can deploy the new key without a gap. The grace period cannot be extended afterwards. If the old key is still in use when its grace is about to end, Ownsend [alerts you](/docs/run/alerts/). **Revoke** is immediate and cannot be undone. It also stops the emails the key scheduled that have not left yet: each fails when it comes due, and is refunded. A rotation does not: the emails of the old key still leave, during the grace period and after it. A revoked or expired key answers `401 invalid_api_key`, and its use shows in the Log as a rejected request.

## Daily budget

The budget caps how many recipients an app may send to in one day, so a bug or a leaked key cannot send without limit. It is optional: an app without one is not capped.

- It counts recipients, not emails: each distinct address in `to`, `cc` and `bcc`, leaving out the ones on the [suppression list](/docs/run/suppressions/).
- The day is the UTC date. The counter starts again at 00:00 UTC.
- A send that does not fit in what is left is refused whole with `429 daily_quota_exceeded`.
- A scheduled email is charged when it is accepted, and refunded if you cancel it. A send that Cloudflare refuses is refunded too.
- Sandbox sends are never charged.

Changing the budget applies to today at once. An [alert](/docs/run/alerts/) opens when an app has used most of the day's budget (80 % by default).

The **burst limit** is separate and also optional: the number of emails an app may send per minute, whatever their recipient count. Each email of a batch counts as one. Above it the answer is `429 rate_limit_exceeded` with a `Retry-After` header.

## Allowed recipients

An app can be restricted to a list of recipients, each entry a full address or a whole domain written `@example.com` (up to 200 entries). It is meant for staging: with the list set to your own domain, a test copy of your service cannot write to real customers. One recipient outside the list refuses the whole request with `403 recipient_not_allowed`. An empty list allows anyone. The list is checked when a request is accepted, and again when a scheduled email comes due: one scheduled before you tightened the list, to a recipient now outside it, fails then and is refunded.

## Keeping bodies

By default Ownsend keeps the HTML and text of what an app sent, so the Log can show it. Bodies are kept for the time set in Settings › Retention (7 days at most), and **Keep bodies** on the app turns it off for that app: the Log then shows who, when and what happened, without the content. Turning it off does not delete bodies already stored; they go when their time is up. Two things are kept either way: the body of a sandbox email, since showing it is the point of the sandbox, and the content of a scheduled email, which waits in the database until it leaves.

## Pause and archive

**Pause** refuses the app's sends with `403 app_paused` until you resume it. Keys, grants and the webhook stay as they are, and the reason you give shows on the app and in the Log. A scheduled email that comes due while the app is paused fails and is refunded. Ownsend pauses an app on its own in one case only: when it has no grant left. High bounce or complaint rates open an alert and leave the decision to you.

**Archive** is for an app that is gone: it revokes every key, removes the grants, turns off the inbound rules that deliver to it and hides it from the list. Its rows stay in the Log. Unarchiving brings back the grants and the rules on domains that are still there, not the keys. An app cannot be deleted, and an archived app keeps its name.

To stop everything at once there is the kill switch in Settings: every app's sends answer `503 sending_disabled` until you turn it off. Alerts still go out, and inbound mail and the dashboard keep working.

## The app's webhook

Each app can have one webhook that receives its events: see [Webhooks](/docs/api/webhooks/) for what is posted and how to verify it. The URL must be https, without credentials, on a DNS name: not an IP address, a local name or Ownsend's own address. A `workers.dev` address is refused too, because one Worker cannot call another there: give the receiving Worker a custom domain.

Setting the first URL issues the signing secret and shows it once. **Rotate secret** issues a new one and keeps signing with the previous one too for 24 hours, so a receiver that accepts both loses nothing. A delivery that fails is retried six times over the following day and the webhook shows as failing meanwhile; deliveries that were given up can be replayed from the app's page.
