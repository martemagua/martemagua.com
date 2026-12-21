# 0004 — Miniatures instead of running demo versions

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

The owner wants visitors to get an idea of his private apps without using
many resources.

## Options considered

| Option | For | Against |
|---|---|---|
| Demo instances of the real apps | The real thing | Six or more containers, reset jobs, and private software open to the internet |
| Screenshots or videos | Quick | Large files, nothing to play with, one language |
| **Miniatures in the page** | 3 to 10 KB each, no server work, nothing private reachable | Have to be drawn by hand and can drift from the app |

## Decision

One small module per app that shows its core idea with invented data, in the
look of the app. It loads when the visitor gets near and rests when nothing
moves.
