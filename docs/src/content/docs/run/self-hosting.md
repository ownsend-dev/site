---
title: What runs on your account
description: "The Cloudflare resources an Ownsend install creates, what is stored and for how long, how sign-in and tokens are protected, and what leaves your account."
sidebar:
  order: 6
---

Ownsend is one Worker on your Cloudflare account, with its own database and storage. Nobody else runs any part of it, and Ownsend keeps your mail nowhere else: what leaves the account is what you send, what you forward, and what you have posted to your own endpoints. This page lists what is there, so you can check it against the Cloudflare dashboard.

## The resources

| Resource | Name | What it holds or does |
|----|----|----|
| Worker | `ownsend` by default | Everything: the API, the dashboard, the queue consumers, the scheduled jobs and the inbound mail handler. |
| D1 database | `courier` | Settings, apps, keys, domains, rules, the send and inbound logs, templates, the activity log. |
| R2 bucket | `courier` | Bodies of sent emails, stored inbound messages and their attachments. |
| KV namespace | `courier` | Ownsend's Cloudflare API token (encrypted) and a few small settings. |
| Queues | `courier-events`, `courier-jobs` | Delivery events from Cloudflare, and Ownsend's own background work: webhook deliveries, scheduled sends. |
| Cron triggers | every 5 and 15 minutes, daily at 03:17 UTC | Catching up on delivery states, checking domains and the suppression list, deleting what has expired. |

The storage keeps the name `courier`, Ownsend's name before it was renamed: renaming a database would mean moving your data. A Deploy-button install uses the names you gave in Cloudflare's form.

Each [domain](/docs/run/domains/) adds a sending domain, its DNS records and an event subscription, plus Email Routing records and a catch-all rule if it receives. If you sign in through Cloudflare Access, there is also an Access application for the dashboard.

## Ownsend's API token

Ownsend works on Email Sending, Email Routing and DNS through one Cloudflare API token. The installer creates it; on a Deploy-button install you create it from a pre-filled form and paste it in. It can edit Email Sending, Email Routing, zone settings, queues and DNS, and read zones, D1 and account analytics.

The token is stored encrypted in KV and is never shown again: Settings shows its fingerprint, tests it, and lets you replace it. With these permissions it cannot delete the Worker or the database, which is why [uninstalling](/docs/run/uninstall/) asks you to sign in with Cloudflare.

## How long things are kept

A job deletes what has expired once a day. Settings › Data › Retention sets the first three.

| What | Kept for |
|----|----|
| The Log: emails, recipients, events, webhook deliveries | 90 days by default, from 7 to 365 |
| Bodies of sent emails | 7 days by default, from 0 (never stored) to 7; an [app](/docs/run/apps/#keeping-bodies) can opt out |
| Stored inbound mail | 30 days by default, from 1 to 90 |
| Sandbox emails, and the Log's refused requests | 7 days |
| Idempotency keys | 24 hours |
| The activity log (sign-ins, agents, every change) | 1 year |

The first row applies to everything already stored, at the next daily run. Bodies and inbound mail get their date when they are stored: lengthening applies to what comes next, shortening also to what is already stored, at the next daily run.

Attachments of a sent email are not stored: they are passed to Cloudflare and dropped. A scheduled email waits with its attachments until it leaves or is canceled.

There is no backup and no export of the whole install. The Log exports the rows on screen as CSV, and inbound messages can be downloaded one by one. For the database, Cloudflare keeps the history itself: [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) restores it to any minute of the last 30 days on the Workers Paid plan. It does not cover R2, where bodies and inbound messages are.

## If the database grows

Ownsend measures its database every 15 minutes and protects itself as it fills, in steps. This needs the token's read access to D1: without it the size is not measured, Overview and Settings › Data say so, and the steps do not follow the database as it grows.

- at 7 GB it [alerts you](/docs/run/alerts/);
- at 8 GB it stops storing bodies;
- at 9 GB it refuses new sends with `503 storage_full` until retention has freed space. Emails already scheduled still leave.

Shortening the Log's retention is the fix.

## Signing in

The dashboard has one owner. You sign in with a passkey, through Cloudflare Access, or both.

- **Passkey.** The installer's last step registers yours. A passkey works only on the address it was made on; a session lasts 30 days.
- **Cloudflare Access.** Ownsend checks Access's signed token on every request and refuses when the Access settings are missing, so a misconfiguration locks the dashboard instead of opening it.
- **If you lose your passkey,** the sign-in page offers two ways back, both proving that you control the Cloudflare account: sign in with Cloudflare through the installer, or set a claim code as a variable on the Worker.

Every change the dashboard makes must come from the dashboard's own origin, so another site cannot act with your session.

## Keys, tokens and secrets

- App keys, owner tokens, agent connections and sessions are stored as hashes. Ownsend cannot show one again, and a copy of the database does not give anyone a working key.
- Ownsend has to be able to use its Cloudflare token and the webhook signing secrets, so those are encrypted instead, with the Worker secret `ENCRYPTION_KEY`. The installer generates it. Changing it locks the stored token and the signing secrets: reconnect the token in Settings and rotate the secrets.
- [Owner agents](/docs/mcp/owner/) connect through OAuth, which you approve in the dashboard, or with a token from Settings › Agents. An OAuth connection renews itself for as long as it is used; a token ends after 90 days without use. Both can be ended from Settings, and everything an agent changes is in the activity log under its name.
- Webhooks and attachment URLs must be https on a DNS name; Ownsend refuses IP addresses, local names, `workers.dev` addresses and its own address.

## What leaves your account

Ownsend has no telemetry and reports nothing to anyone. It makes these outside requests, and no others:

- **Cloudflare's API,** to send, to manage domains and to read delivery states.
- **Your endpoints:** app webhooks, the alert webhook, and attachment URLs your apps give it to fetch.
- **The update check:** once a day it reads `ownsend.dev/version.json`, a public file with the latest version number. Nothing about your install is sent. Settings › System turns it off.
- **An agent's client document,** when an agent that asks to connect identifies itself by a URL.
- **Your Access team's signing keys,** when you sign in through Cloudflare Access.

## What it costs

Ownsend itself is free. Cloudflare bills what it uses ([compared with Resend](/vs/resend/)):

- Sending to anyone needs the Workers Paid plan. On Workers Free, Email Sending only delivers to your account's verified addresses.
- Email Sending includes a number of emails a month on that plan and charges per thousand beyond it; receiving through Email Routing is not charged. [Cloudflare's pricing](https://developers.cloudflare.com/email-service/platform/pricing/) has the current figures.
- The Worker, D1, KV, R2 and the queues are billed by Cloudflare like any others on your account.
