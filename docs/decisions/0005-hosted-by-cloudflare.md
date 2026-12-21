# 0005 — Hosted by Cloudflare instead of the home server

- **Status:** Accepted (replaces the hosting part of 0003)
- **Date:** 2026-12-21

## Context

The page was going to run on the owner's server, reached through a Cloudflare
Tunnel. The owner asked whether Cloudflare could host it instead. His other
apps stay on the server.

## Options considered

| Option | For | Against |
|---|---|---|
| **Cloudflare, static assets** | Free, online when the server is not, no visitor reaches the home network, a merge publishes it, test address per pull request | More depends on Cloudflare |
| The owner's server | Everything in one place | Offline with the server, needs a container, a tunnel route and monitoring; Cloudflare sits in front anyway |

## Decision

Cloudflare. There is no private data on the page, and it stays plain files that
can move back or elsewhere at any time.

## Consequences

- The nginx container is gone. Headers are in `site/_headers`.
- A small `build.js` puts the postal address into the Impressum from a secret
  setting, because it must not be in this public repository.
- `wrangler`, Cloudflare's command-line tool, is the only dependency, used for
  building and testing. Nothing of it reaches visitors.
- The merge is the release. The domain itself is added in the dashboard, so
  going public stays a separate step.
