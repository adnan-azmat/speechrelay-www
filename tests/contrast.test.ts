import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The contrast table in DESIGN_PRINCIPLES.md is only worth reading if it is
// checked. This parses the committed tokens and re-measures them, so a value
// edited without re-measuring fails here rather than in production. It reads
// tokens.css rather than a copy of the palette, which is the only way the two
// cannot drift apart.

const css = readFileSync(join(process.cwd(), "src/design/tokens.css"), "utf8");

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`no ${selector} block in tokens.css`);
  const body = css.slice(start, css.indexOf("\n}", start));
  const tokens: Record<string, string> = {};
  for (const match of body.matchAll(
    /(--color-[a-z0-9-]+):\s*(#[0-9a-f]{6});/g,
  )) {
    tokens[match[1]!] = match[2]!;
  }
  return tokens;
}

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function ratio(a: string, b: string): number {
  const one = luminance(a);
  const other = luminance(b);
  return (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
}

const SURFACES = ["--color-bg", "--color-surface", "--color-surface-inset"];
const TEXT = [
  "--color-text",
  "--color-muted",
  "--color-accent",
  "--color-live",
  "--color-highlight",
  ...Array.from({ length: 8 }, (_, i) => `--color-speaker-${i + 1}`),
];
// A fill and the ink written on top of it.
const FILLS: [string, string][] = [
  ["--color-accent", "--color-accent-ink"],
  ["--color-live", "--color-live-ink"],
  ["--color-highlight", "--color-highlight-ink"],
];

const paper = block(":root");
const ink = { ...paper, ...block(':root[data-mode="ink"]') };

// A token this file names but tokens.css does not define is a failure, not an
// undefined that silently measures as black.
function value(tokens: Record<string, string>, name: string): string {
  const hex = tokens[name];
  if (!hex) throw new Error(`tokens.css defines no ${name}`);
  return hex;
}

describe.each([
  ["paper", paper],
  ["ink", ink],
])("%s mode meets WCAG AA", (_mode, tokens) => {
  it.each(TEXT)("%s is readable on every surface", (name) => {
    for (const surface of SURFACES) {
      const measured = ratio(value(tokens, name), value(tokens, surface));
      expect(measured, `${name} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(FILLS)("ink on %s is readable", (fill, inkToken) => {
    const measured = ratio(value(tokens, inkToken), value(tokens, fill));
    expect(measured, `${inkToken} on ${fill}`).toBeGreaterThanOrEqual(4.5);
  });

  it("draws control edges above the 3:1 non-text floor on every surface", () => {
    // --color-border is deliberately below this: it is a rule between blocks,
    // never a control edge, and nothing perceivable may depend on it.
    for (const surface of SURFACES) {
      const measured = ratio(
        value(tokens, "--color-control-border"),
        value(tokens, surface),
      );
      expect(measured, `control border on ${surface}`).toBeGreaterThanOrEqual(
        3,
      );
    }
  });

  it("gives every speaker a distinct value", () => {
    const speakers = Array.from({ length: 8 }, (_, i) =>
      value(tokens, `--color-speaker-${i + 1}`),
    );
    expect(new Set(speakers).size).toBe(8);
  });
});
