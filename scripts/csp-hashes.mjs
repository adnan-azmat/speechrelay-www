#!/usr/bin/env node
// Enforce the strict script policy on prerendered pages without giving up
// their static caching (#228; owner, 2026-09-24: build-time hashes, enforced,
// no report endpoint).
//
// Next writes an inline bootstrap script into every prerendered document, so
// `script-src 'self'` alone would block hydration, and a nonce needs dynamic
// rendering (#125, #160). After `next build` this hashes each prerendered
// page's inline scripts and writes the policy into that page as a
// `<meta http-equiv="Content-Security-Policy">`, right after `<meta charSet>`
// and so before any script. The response header keeps the directives a meta
// policy cannot carry (`frame-ancestors`).
//
//   node scripts/csp-hashes.mjs    rewrite every prerendered HTML page
//
// On Vercel, Next's build adapter copies the pages into `/vercel/output`
// inside `next build` ("Running onBuildComplete from Vercel", then "Build
// Completed in /vercel/output"), before this runs, so those copies are
// rewritten too. A local `vercel build` copies into `.vercel/output` later,
// from pages that already carry the policy, and they are skipped. The static
// 404 and 500 pages come from `.next/server/pages`.
//
// The directives come from `csp-policy.mjs` at the repository root, which
// `next.config.ts` reads too. Vendored from speechrelay-www; change it there.
import { createHash } from "node:crypto";
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const PAGE_ROOTS = [
  ".next/server",
  ".vercel/output",
  ...(existsSync("/vercel/output") ? ["/vercel/output"] : []),
];
const { STRICT_CSP } = await import(
  pathToFileURL(resolve(root, "csp-policy.mjs")).href
);

const CHARSET = '<meta charSet="utf-8"/>';
const MARKER = 'http-equiv="Content-Security-Policy"';
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

function htmlFiles(dir) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return [];
  }
  return names.flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

// An inline script is one without `src`. The browser hashes its text as
// parsed: raw between the tags, with line endings normalised to LF.
export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const [, attributes, body] of html.matchAll(SCRIPT)) {
    if (/\ssrc\s*=/i.test(` ${attributes}`)) continue;
    hashes.add(
      `'sha256-${createHash("sha256").update(body.replace(/\r\n?/g, "\n"), "utf8").digest("base64")}'`,
    );
  }
  return [...hashes];
}

export function policyFor(html, directives = STRICT_CSP) {
  const hashes = inlineScriptHashes(html).join(" ");
  return directives
    .map((directive) =>
      directive.startsWith("script-src ") && hashes
        ? `${directive} ${hashes}`
        : directive,
    )
    .join("; ");
}

export function withPolicy(html, directives = STRICT_CSP) {
  if (html.includes(MARKER)) throw new Error("already carries a CSP meta");
  const at = html.indexOf(CHARSET);
  const firstScript = html.search(/<script\b/i);
  if (at === -1) throw new Error(`no ${CHARSET} to anchor the policy`);
  if (firstScript !== -1 && firstScript < at)
    throw new Error("a script comes before the policy could");
  const meta = `<meta ${MARKER} content="${policyFor(html, directives)}"/>`;
  const end = at + CHARSET.length;
  return html.slice(0, end) + meta + html.slice(end);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const files = PAGE_ROOTS.flatMap((dir) => {
    const found = htmlFiles(resolve(root, dir));
    // Says where the pages were looked for, so a deployment that serves them
    // from somewhere else shows up in its build log.
    console.log(`csp-hashes: ${dir}: ${found.length} HTML files`);
    return found;
  });
  // A build that produced no prerendered page would otherwise pass silently
  // and ship without the policy.
  if (!files.some((file) => file.includes("/.next/server/app/"))) {
    console.error("csp-hashes: no prerendered HTML under .next/server/app");
    process.exit(1);
  }
  let failed = false;
  for (const file of files) {
    const name = relative(root, file);
    const html = readFileSync(file, "utf8");
    if (html.includes(MARKER)) continue;
    try {
      writeFileSync(file, withPolicy(html));
      console.log(
        `csp-hashes: ${name} (${inlineScriptHashes(html).length} inline)`,
      );
    } catch (error) {
      console.error(`csp-hashes: ${name}: ${error.message}`);
      failed = true;
    }
  }
  process.exit(failed ? 1 : 0);
}
