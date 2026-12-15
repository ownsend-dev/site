---
title: Agents and MCP
description: "Ownsend's two MCP servers: one for an app's agent with its key, one for the owner's agent."
sidebar:
  order: 0
  label: Overview
---

Ownsend serves two MCP servers, so an agent can do what an app or the owner can do, with the same limits.

| Server | Endpoint | Opens with | What the agent can do |
|---|---|---|---|
| [App server](/docs/mcp/app/) | `POST /mcp` | An app key | Send, read and reschedule that app's emails, and read the inbound mail routed to it: the [API](/docs/api/) as tools. |
| [Owner server](/docs/mcp/owner/) | `POST /mcp/owner` | OAuth, or an owner token from Settings › Agents | What the dashboard shows and, if you allow it, what its forms do: apps, keys, domains, suppressions, templates, alerts. |

Give an app's agent the app server: the key scopes everything to that one app. Use the owner server for your own assistant, read-only unless you choose otherwise; every action it takes is audited to you.

## Transport

Both servers speak MCP's Streamable HTTP transport in its stateless form: one endpoint, JSON-RPC 2.0 in and out. No sessions and no server-to-client stream (`GET` answers 405), so any client that speaks Streamable HTTP works. A foreign `Origin` is 403. Every answer carries `X-Ownsend-Request-Id`.

Both eras of the protocol are served on the same endpoint: 2026-07-28, where every request names its version and capabilities in `_meta` and the `MCP-Protocol-Version`, `Mcp-Method` and (for `tools/call`) `Mcp-Name` headers must match the body (`server/discover`, `tools/list`, `tools/call`; an unknown version is `-32022` listing those supported, a header mismatch `-32020`, both HTTP 400); and 2025-03-26 to 2025-11-25 with `initialize` and `ping`.

## Errors

A refused call (unknown recipient domain, suppressed recipients, a rate limit, a message of another app) comes back as a tool result with `isError: true` whose content is the API's error object (`statusCode`, `name`, `message`), so the agent can read it (a rate limit adds `retry_after` in seconds); malformed JSON-RPC and server faults are JSON-RPC errors, the latter naming the request id.
