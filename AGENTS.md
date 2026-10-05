# AGENTS.md — speechrelay-www

The working agreement for every agent (Claude Code, Codex CLI, opencode) in this
repository. `CLAUDE.md` only points here; do not put rules there.

## Role

Marketing site for SpeechRelay: static Next.js app with no database, no auth and no network calls. Hardest invariant: never publish an unmeasured number.

## What this is

`speechrelay-www` is the **marketing site** for SpeechRelay, the CPU-only
streaming speech-AI API. It is **deployed and public**: Vercel serves it at
`www.speechrelay.online` and auto-deploys on push to `main`, so a push here is a
live publication. `/privacy`, `/terms` and `/dpa` are the published legal
documents; changing their wording is publishing it, and needs the owner.

The product lives elsewhere: the inference worker is the private `dicon_serve`
repository (GitHub `adnan-azmat/speechrelay`), the control plane is
`speechrelay-control`. Neither is duplicated here. This repository has **no
database, no auth, no Azure, and no server-side state**, and it makes no network
calls in either direction, except the same-origin page-view beacon below.

## Tracking — one queue only

All work status lives in the central issue queue,
<https://github.com/adnan-azmat/speechrelay/issues>, which belongs to the core
repository. This repository's issues carry the `repo:speechrelay-www` label:
`gh issue list -R adnan-azmat/speechrelay --label repo:speechrelay-www`.

This sibling repository has **no issue tracker of its own**. Do not create
issues, issue forms, backlogs or trackers here; file and amend everything
centrally.

## Toolchain

- Node `24.3.0` (pinned by `.nvmrc`), package manager `pnpm@10.15.0`
  (pinned by `packageManager` in `package.json`), exact versions declared in
  `.speechrelay/manifest.json`.
- Next.js 16 App Router, React 19.1.1, TypeScript 5.9 (strict), Vitest 4.1,
  ESLint 9, Prettier 3.6.
- The fast tier is deterministic and offline: no network, no real servers, no
  skips. A missing prerequisite is a failure, not a skip.

## Checks

| command             | proves                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `pnpm format:check` | Prettier formatting, Markdown included (gate only, never rewrite)                                  |
| `pnpm lint`         | ESLint over `src`, `tests`, config                                                                 |
| `pnpm typecheck`    | `tsc --noEmit`                                                                                     |
| `pnpm test`         | Vitest fast tier                                                                                   |
| `pnpm build`        | production build                                                                                   |
| `pnpm doctor`       | read-only readiness report (`scripts/session-doctor.mjs`)                                          |
| `pnpm text-hygiene` | changed-file gate for a missing final newline; never rewrites                                      |
| `pnpm check-bundle` | first-load JavaScript per prerendered route against the committed budget; needs `pnpm build` first |

CI runs install with a frozen lockfile, then format:check, lint, typecheck,
test and build, plus text hygiene on changed files, on every push to `main`
and every pull request. The Dependency audit runs weekly and when
`package.json` or the lockfile changes.

- The doctor reports anything it cannot verify as **unknown or stale, never
  success**. Run it at session start.
- `node scripts/check-text-hygiene.mjs` excludes vendored, generated and binary
  paths (`--print-excludes` lists them).
- `.speechrelay/manifest.json` is the strict manifest (role, default branch
  `main`, exact toolchain, check commands, central queue URL, env-var names
  only). The doctor validates it against the repository; drift fails the doctor.
- Check evidence is recorded per SHA in `.speechrelay/state/evidence/<sha>.json`
  (schema 1: `sha`, `checks`), gitignored from inside `.speechrelay/state/`. The
  doctor reports only evidence that matches the checked-out SHA; anything else
  is stale. The opt-in producer is `node scripts/session-doctor.mjs
--write-evidence`; it refuses a dirty tree and writes per-checkout local
  evidence only. The core repository uses a different layout on purpose; the
  mapping is in `docs/DELEGATION.md` in the workspace repository.

**Playwright is deliberately not in this repository.** The pages are static
server components rendered with `react-dom/server` in the tests; this is a
decision, not an oversight — don't "fix" it by adding it early.

## The content rule — the hardest invariant in this repository

**This project never publishes an unmeasured number.** Do NOT write any
performance, accuracy, latency, capacity, speed, or comparison claim anywhere on
the site or in its copy — no "10x faster", no "99% accurate", no "real-time", no
competitor comparison, no customer logos, no testimonials. Any performance
number must be traceable to a measurement in `dicon_serve/docs/`. Inventing one
is the single worst thing you can do in this repository.

`tests/content-policy.test.tsx` fails the build on any digit or claim word in
the rendered landing page and its metadata. The pricing and legal pages carry
owner-decided figures (the planned price, retention durations) from
`src/lib/pricing.ts` and `src/lib/legal.ts`, never measurements. Do not weaken
a test to make copy pass; fix the copy.

**No trackers, no third-party scripts, no external network calls of any kind,
and no analytics but one.** No `<script src>`, no CDN stylesheets, no
third-party fonts, no remote images, no `next/font/google`, no `next/script`.
The one exception is cookieless page-view counting from Vercel Web Analytics
(owner, 2026-10-04, #313): `src/design/site-analytics.tsx` loads
`/_vercel/insights/script.js` from this origin, sends page views only, and
drops query strings and fragments before anything is recorded. No custom
events, no analytics package, and nothing else may add a script;
`tests/content-policy.test.tsx` fails if any other module does.
A self-hosted open-licence typeface committed to the repository and served from
this origin is allowed (owner, 2026-09-18, `dicon_serve/docs/DECISIONS.md`).
A page load must not touch anything but the origin that served it. Links to our
own sibling sites are allowed; the content-policy test asserts the origin of
every absolute URL.

## Hard invariants — do not violate these

1. **The content rule above.** No unmeasured number, no claim word, no
   comparison, no testimonial, ever, in page copy, metadata, or any asset.
2. **No third-party anything.** No trackers, external scripts, fonts, images,
   or network calls of any kind, and no analytics beyond the same-origin page
   views above.
3. **Every dependency pinned to an exact version, `pnpm-lock.yaml` committed.**
   No `^`/`~` ranges. Never change a lockfile to add the doctor or hygiene
   scripts; they are dependency-free Node builtins.
4. **This is a static site.** No database, no auth, no Azure, no environment
   variables, no server-side state. If a change needs any of those, the change
   is wrong for this repository.
5. **This repository is the supplier of the shared front-end files.** The other
   four front ends copy `src/design/` and `scripts/session-doctor.mjs`,
   `scripts/check-text-hygiene.mjs`, `scripts/vendor-pin.mjs` and
   `scripts/csp-hashes.mjs` from a committed revision of this repository.
   After changing any of them, run `node scripts/vendor-pin.mjs rehash`, commit
   here, and only then update the consumers. Read `src/design/README.md` before changing the design system.
6. **Read `src/design/DESIGN_PRINCIPLES.md` before any front-end work here.**
   It is the standard every UI or UX change is reviewed against — the hard
   invariants, typography, colour, spacing, motion, interface writing and the
   accessibility floor — and it is required, not background reading. It is part
   of the vendored design system, so it is changed here and re-pinned in the
   consumers like any other file in `src/design/`.

## Repo layout

| path                       | what lives there                                                    |
| -------------------------- | ------------------------------------------------------------------- |
| `src/app/`                 | Next.js App Router: layout, landing, pricing, legal, waitlist pages |
| `src/lib/`                 | page copy kept out of page modules so it can be reviewed and tested |
| `src/design/`              | the shared design system and site header/footer                     |
| `tests/`                   | Vitest: page rendering and content-rule enforcement                 |
| `.github/workflows/ci.yml` | CI on `main` and PRs                                                |

## How to work here

- **Measure, don't assume.** If you state a number, say where it came from.
  **Never invent completed work in a doc. If something was not measured, say it
  was not measured.** Never invent a benchmark, a cost, or an issue number.
- Smallest complete change that satisfies the stated acceptance criteria. No
  drive-by refactors.
- **Commit at meaningful boundaries.** A finished ticket, a reviewed lane, a
  defect fixed with its regression test — anything coherent enough to describe
  in one line and worth finding again in the history. Run the verification first
  and quote its real numbers in the message. Never commit broken or
  half-finished work, and never batch unrelated changes into one commit.
- **Never `git add -A`** — a live Cloudflare token sits in an untracked `.env`.
  Stage explicit paths, always.
- No cloud mutations, nothing that costs money.

**Session start and end.** Sessions run from the workspace folder and follow
its session cycle: `../AGENTS.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/AGENTS.md>.
An agent given a single task in this repository without that cycle runs
`pnpm doctor` first, and at the end updates the issue and, when the issue needs
one, the check receipt.

## Delegating to other CLI models

The orchestrator investigates, decides, reviews, verifies and commits; delegated
lanes type in isolated worktrees and never commit. Routing, launch commands and
lane rules for all six repositories live in one file in the workspace repository:
`../docs/DELEGATION.md` from a standard checkout, or
<https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/DELEGATION.md>. If
you cannot read it, do not guess model names or flags, and do not launch lanes;
the rules in this file still apply.

## Claude Code

Claude Code also reads `.claude/agents/` (`reviewer`, `security-reviewer`; both
read-only) and `.claude/settings.json` (tool allow and deny lists).

## Writing: plain English, and comments that earn their place

- **Write plain, standard English.** In instructions, comments, commit messages,
  issue updates and customer-facing copy. No ornamental or cryptic phrasing, no
  padding. A reader who was not in the conversation should understand it.
- **Delete comments that restate what the code plainly does.** Keep and require
  comments that explain **why** a non-obvious choice was made — a constraint, a
  measurement, a bug that a naive change would reintroduce. Those are the most
  valuable text in this project and several actively prevent regressions.
- Prefer reuse and small modules over repetition. Do not add a second way to do
  something that already has one.
- **Test what matters** (owner, 2026-09-15). Add tests for real behaviour and
  real failure modes, not for every line. Keep them neither verbose nor too
  narrow, and do not restate what another test or a framework guarantee already
  covers. Code and tests are concise, correct, clean and easy to read, with no
  bloat.

## Traps

**`tests/content-policy.test.tsx` forbids any digit in rendered home copy and metadata.**
Write "eight speakers", never "8". Docs allows protocol numbers, so copy that passes there can fail here.

**Keep availability in `FEATURES` data, pinned by `tests/availability.test.tsx`.**
A CTA to a sibling SpeechRelay origin passes the content policy (it checks origins); the limit itself must stay in words.

**`src/lib/legal.ts` is live on `/privacy`, `/terms` and `/dpa`, and a push publishes it.**
It states the live storage behaviour (30-day default; 7, 30, 90 days or Off; erased within 10 days, which rests on the lifecycle rule for previous blob versions in `dicon_serve`). Wording changes need the owner's approval, and every published duration changes in one commit or none.

**This repository supplies `src/design/` to the other four front ends.**
After changing a file here run `node scripts/vendor-pin.mjs rehash`, commit, then `update --supplier ../speechrelay-www` in every consumer.

**`pnpm lint` can exceed a 120 s command timeout under login-node load.**
It finished clean with a longer budget; rerun before calling it a failure.

**ESLint's `no-redeclare` rejects a component and an imported type with the same name.**
TypeScript keeps value and type namespaces apart, but `eslint-config-next`'s base rule does not: `export function LegalDocument` beside `import type { LegalDocument }` fails `pnpm lint`. Alias the type import.

**The strict script CSP is a per-page `<meta>` written by the build's adapter (#228).**
`adapterPath` in `next.config.ts` is `scripts/csp-hashes.mjs`, which hashes each prerendered page's inline scripts into the policy from `csp-policy.mjs` in `onBuildComplete`, then calls Vercel's own adapter (`NEXT_ADAPTER_PATH`). A step after `next build` is too late on Vercel: the platform adapter has already taken its copies. A route that stops being prerendered gets no strict policy, and a script placed before `<meta charSet>` fails the build. `next dev` never runs it.

**Pages export their full title from `pageTitle()`; the root layout has no `title.template`.**
A template would append the site name a second time, and `tests/titles.test.ts` reads each page's `metadata.title` as the rendered title (#128).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
