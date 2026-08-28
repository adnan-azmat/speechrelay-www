# speechrelay-www

The marketing site for SpeechRelay, the streaming speech-AI API. This repo is
currently a **scaffold**: a Next.js App Router skeleton with a placeholder
landing page. There is no design, no real content, and no deployment yet.

The placeholder page describes only what the product does — streaming
multi-talker and target-speaker transcription. This site publishes no
unmeasured numbers, runs no analytics or trackers, loads no third-party
scripts, and makes no external network calls. See `CLAUDE.md` for the full
content rule.

## Prerequisites

- Node, pinned by `.nvmrc` (`24.3.0`) — `nvm use`, or any Node version manager
  that reads `.nvmrc`.
- `corepack enable`, then `corepack prepare pnpm@10.15.0 --activate` — pnpm
  itself is not installed separately; corepack pins the exact version.

## Install

```bash
corepack enable
pnpm install --frozen-lockfile
```

## Dev server

```bash
pnpm dev
```

## Tests

```bash
pnpm test
```

Tests render the pages with `react-dom/server` and assert on the markup,
including the content rule (no unmeasured numbers, no third-party embeds).

## Format, lint, typecheck, build

```bash
pnpm format        # rewrite with Prettier
pnpm format:check  # check only
pnpm lint
pnpm typecheck
pnpm build
```

CI runs install (frozen lockfile), format:check, lint, typecheck, test, and
build on every push.
