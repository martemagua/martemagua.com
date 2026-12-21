# 0003 — Plain files, served by nginx in a container

- **Status:** Accepted; the hosting part is superseded by [0005](0005-hosted-by-cloudflare.md)
- **Date:** 2026-12-21

## Options considered

| Option | For | Against |
|---|---|---|
| **Plain HTML, CSS, JavaScript modules** | Nothing to update, loads fast (about 70 KB) | Texts in three languages need a little code |
| Site generator (Astro) | Better for many pages or a blog | A build and dependencies for a single page |
| FastAPI app, like the owner's other apps | Same as the rest | There is nothing to compute or store |

## Decision

Plain files in `site/`. nginx serves them from a read-only container that
keeps no access log, answers `/healthz` with the deployed commit and sends a
strict Content-Security-Policy. The typeface is served from here too, so no
visitor's address reaches a third party.

## Consequences

A blog or a word log would be the moment to look at this again.
