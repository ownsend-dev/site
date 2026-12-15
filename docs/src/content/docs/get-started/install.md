---
title: Install Ownsend
description: "Install Ownsend on your Cloudflare account with the installer, the Deploy button or a clone."
sidebar:
  order: 1
---

Ownsend runs on your own Cloudflare account. One Ownsend per account: it manages things that belong to the account rather than to the Worker (the suppression list, Email Routing rules, DNS records and its API token), so two installs would fight over them. For a staging instance, use a second Cloudflare account.

## Before you start

- A Cloudflare account with **R2 enabled**. R2 is free within its allowance; the installer checks it.
- Your sending domain's **zone on Cloudflare**.
- To send to real recipients, **Workers Paid**. On Workers Free, Email Sending reaches only addresses verified on the account: enough to try Ownsend. Inbound mail through Email Routing is free.

## With the installer (recommended)

1. Open [install.ownsend.dev](https://install.ownsend.dev/install/) and **sign in with Cloudflare**. On Cloudflare's screen, switch on **Account API Tokens Write** under Sensitive scopes; it starts off.
2. **Ownsend builds itself**: the installer creates the Worker, database, storage, queues and Ownsend's own API token on your account.
3. **Register a passkey.** The first-run page then walks you through your sending domain, your first app and key, and a test send.

It takes about five minutes. Cloudflare Access can be layered on top later for single sign-on.

## With the Deploy button or a clone

[Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/ownsend-dev/ownsend/tree/release) copies Ownsend into a GitHub or GitLab repository of yours and deploys it. To run it from a clone with wrangler, follow [the repository's guide](https://github.com/ownsend-dev/ownsend#from-a-clone). A custom domain such as `ownsend.yourdomain` can be added later either way.

## Next

[Add a sending domain](/docs/get-started/first-domain/), then [send your first email](/docs/get-started/first-send/). Later: [what runs on your account](/docs/run/self-hosting/), [updating](/docs/run/update/) and [uninstalling](/docs/run/uninstall/).
