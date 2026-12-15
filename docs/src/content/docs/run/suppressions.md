---
title: Suppressions
description: "The list of addresses Ownsend does not send to: how it fills, how to add and remove an address, and what a send to a suppressed address returns."
sidebar:
  order: 4
---

A suppressed address is one Ownsend does not send to. The list is Cloudflare's, kept on your account by Email Sending, and Ownsend reads it and applies it to every request it accepts. You see it on **Suppressions**.

Cloudflare adds an address on its own when mail to it bounces or the recipient marks it as spam:

- A complaint, or a hard bounce because the mailbox or its domain does not exist, suppresses the address with no end date.
- Other hard bounces suppress it for seven days, and a soft bounce (a full mailbox, a server that is down) for 24 hours.

These are Cloudflare's rules, and its [documentation](https://developers.cloudflare.com/email-service/concepts/suppressions/) has the current ones.

An entry applies to the whole account or to one sending domain. The ones Cloudflare adds after a bounce or a complaint apply to the domain the email was sent from, so a problem on one domain does not block the recipient on your others. A send is checked against the account's entries and those of its own domain.

## What a send to a suppressed address does

- The address is left out of what goes to Cloudflare. The other recipients get the email and the request answers as usual.
- The email keeps the address, with the status `suppressed`: [reading the email](/docs/api/get/) shows it per recipient, and the Log shows the email as `partial`.
- A recipient Ownsend knows to be suppressed is not charged to the app's [daily budget](/docs/run/apps/#daily-budget).
- When every recipient is suppressed, nothing is sent and the answer is `422 all_recipients_suppressed`.

An app's webhook receives `email.suppressed` when Cloudflare itself turns an address down as suppressed at the moment of sending, which happens when its list has an entry Ownsend had not read yet. That recipient was charged to the budget when the request was accepted, and is given back.

## Keeping the list current

Ownsend reads the whole list from Cloudflare every 15 minutes, and **Refresh now** reads it at once. The page says when it was last read. An entry that Cloudflare no longer returns goes from Ownsend after two complete reads without it; a read that failed part-way, or that comes back empty, removes nothing.

Each entry shows why it is there (hard bounce, soft bounce, complaint, added by hand), when it expires if Cloudflare gave it an end, and the last email that ran into it.

## Adding and removing

**Add** suppresses one address for the whole account, without an end date. Use it when someone asks not to be written to any more. Ownsend writes it to Cloudflare's list first, so it also holds for anything else that sends through Email Sending on your account.

**Remove** takes an address off Cloudflare's list, and Ownsend sends to it again from the next request. An email already scheduled keeps the list as it was when it was accepted. Remove an address only when its owner asked for mail again: if it bounces or complains again, Cloudflare suppresses it again. Entries that Cloudflare marks read-only cannot be removed and expire on their own.

[Owner agents](/docs/mcp/owner/) have `list_suppressions`, `add_suppression` and `remove_suppression`. Apps have no access to the list: an app learns about a suppressed recipient from the email's status.

## Ownsend's test address

Each sending domain has one entry you did not add: `suppressed-probe@` followed by the domain, shown as **Ownsend's test address**. When a domain is added, Ownsend sends one message to you and to this address, and checks that Cloudflare dropped the second: that proves suppressed addresses really are held back on this domain before any app sends from it. The entry cannot be removed while the domain is there, and Ownsend puts it back if it is deleted at Cloudflare. [Removing the domain](/docs/run/domains/#removing-a-domain) takes it off the list. An entry left behind by a domain removed before 0.1.37 has a **Remove** button of its own.
