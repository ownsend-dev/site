---
title: Domains and DNS
description: "What adding a domain to Ownsend does on Cloudflare: the DNS records, the stages, sending and receiving, and what removing a domain deletes."
sidebar:
  order: 1
---

A domain in Ownsend is a name on a zone of your Cloudflare account that Ownsend may send from, receive for, or both. It can be a subdomain such as `mail.example.com` or the zone itself. [Add a sending domain](/docs/get-started/first-domain/) is the short version; this page says what happens behind each step.

The zone must be active on the Cloudflare account Ownsend is installed on. A zone on another account, or a domain whose DNS is elsewhere, cannot be added.

## The DNS records

Ownsend does not invent the records: it asks Cloudflare which ones the name needs. **Check records** shows them next to what the zone already has, and nothing is created until you confirm. For a domain `mail.example.com` they are:

| Record | Name | What it is for |
|----|----|----|
| MX (three) | `cf-bounce.mail.example.com` | Where bounces come back to. |
| TXT, SPF | `cf-bounce.mail.example.com` | Lets Cloudflare's servers send for the bounce address. |
| TXT, DKIM | `cf-bounce._domainkey.mail.example.com` | The key that signs your mail. |
| TXT, DMARC | `_dmarc.mail.example.com` | What receivers do with mail that fails the checks. |

Everything sits under the domain's own name. The MX records are for the bounce address only: mail written to `mail.example.com` itself keeps going where it went before.

Ownsend never changes an SPF, DMARC or MX record you already have. One that differs from what Cloudflare asks for is left as it is and shown as differing. If Cloudflare does not accept it, the domain stays pending until you edit the record in Cloudflare DNS.

**DMARC.** When the name has no DMARC record, Cloudflare adds one with `p=reject`: receivers reject every unauthenticated message claiming to come from that name, not only Ownsend's. That is the right policy for a subdomain only Ownsend sends from. If other systems send from the same name, choose **Add with p=none instead** on the preview. The choice is made once, when the domain is added.

## The stages

Adding a domain goes through seven stages. Each can be run again, and leaving the page keeps the stage reached.

1. **Create domain.** Cloudflare creates the sending domain and writes its records.
2. **Add DNS records.** Adds whatever is still missing.
3. **Verify DNS.** Cloudflare checks the records on its own schedule, usually within a few minutes. Until then the domain is pending, with the reason: a record is missing, there are two SPF records, and so on.
4. **Drop suppressed recipients.** Turns on the Cloudflare setting that leaves out [suppressed addresses](/docs/run/suppressions/) instead of failing the whole email.
5. **Confirm drop.** Ownsend sends one real message to you and to its own suppressed test address, and checks that Cloudflare dropped the second. It can take a minute or two, and the page moves on by itself.
6. **Subscribe to events.** Has Cloudflare send the domain's delivery events (delivered, bounced, complained…) to Ownsend's queue. They are what the Log and your apps' webhooks show.
7. **Done.** The domain can send once it is granted to an [app](/docs/run/apps/).

A stage that fails stops there with Cloudflare's reason, and the domain shows **Stopped** with a **Resume** button. Ownsend [alerts you](/docs/run/alerts/) about a stopped domain.

On the Workers Free plan Email Sending only delivers to verified addresses, so stage 5 stops with a message saying so. Sending to anyone needs the Workers Paid plan.

## Afterwards

Ownsend checks its domains with Cloudflare every 15 minutes, 25 at a time. If a record is changed and the domain stops verifying, it goes back to pending and apps get `403 forbidden_sender` until it is fixed. The same happens if the drop setting is turned off at Cloudflare, or the sending domain is deleted there: resume the domain to repair it. An event subscription deleted or changed at Cloudflare is the exception: Ownsend puts it back by itself at its next check.

If Cloudflare sends no event for an hour after a send, the domain shows it and an alert opens. Ownsend also reads delivery states from Cloudflare's analytics every five minutes, so the Log still fills in without events, as long as its token may read the account's analytics.

## Receiving

Sending and receiving are separate. A domain sends once it has gone through its stages; it receives only when you turn receiving on, on the domain's **Receiving** tab. What happens to the mail is decided by its [inbound rules](/docs/run/inbound-rules/).

Turning receiving on does two things on Cloudflare:

- It adds Email Routing's MX records for that name. For a subdomain only the subdomain is touched, and the zone's own mail stays where it is.
- It points the zone's catch-all rule at Ownsend. The rule that was there is saved and put back when you turn receiving off, unless you changed the catch-all yourself in between: then it is left as you set it.

Ownsend refuses to turn receiving on when the name's MX records point at another mail provider, or when the zone already has an enabled catch-all of its own: both would take mail away from where it goes today.

When the zone's Email Routing was off, turning receiving on for a subdomain switches it on for the zone, and Cloudflare adds an SPF and a DKIM record at the zone's root. Ownsend records which of these it caused. Turning receiving off deletes them and switches Email Routing off again, unless something else on the zone uses it: a routing rule of yours, your own catch-all, or another routed address. When another Ownsend domain on the zone still receives, the catch-all stays and passes to that domain.

A domain with receiving off receives nothing: mail that still reaches Ownsend for it, through a catch-all another domain of the zone holds, is refused like mail for a name Ownsend does not have, and its rules do not run.

## Removing a domain

A domain can be removed once none of your apps holds a grant on it. The dialog lists what will stay at Cloudflare before you confirm.

- **Deleted:** the sending domain, its records, the event subscription and the receiving setup, each only if Ownsend created it; and the test address `suppressed-probe@` the domain, which Ownsend had put on the account's suppression list to check the domain.
- **Kept:** anything that existed before Ownsend, and the `p=reject` DMARC record Cloudflare created, which Cloudflare leaves in place. Delete it in Cloudflare DNS if you no longer want it. A DMARC record set to `p=none` at your request is Ownsend's, and goes.
- **In Ownsend:** the domain's grants go, its inbound rules are turned off, and the Log keeps its rows.

If Cloudflare refuses one of the deletions, the domain stays, marked as not fully removed; removing it again finishes what is left.
