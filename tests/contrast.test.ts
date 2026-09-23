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

function hue(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(
    (offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255,
  ) as [number, number, number];
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b);
  if (span === 0) return 0;
  const degrees =
    max === r
      ? ((g - b) / span) % 6
      : max === g
        ? (b - r) / span + 2
        : (r - g) / span + 4;
  return (degrees * 60 + 360) % 360;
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
  "--color-success",
  "--color-danger",
  "--color-info",
  ...Array.from({ length: 8 }, (_, i) => `--color-speaker-${i + 1}`),
];
// A fill and the ink written on top of it.
const FILLS: [string, string][] = [
  ["--color-accent", "--color-accent-ink"],
  ["--color-live", "--color-live-ink"],
  ["--color-success", "--color-success-ink"],
  ["--color-danger", "--color-danger-ink"],
  ["--color-info", "--color-info-ink"],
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

  it("draws meaningful boundaries above the 3:1 non-text floor on every surface", () => {
    // --color-border is deliberately below this: it is a rule between blocks,
    // and nothing perceivable may depend on it.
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

  it("keeps success away from the accent, which shares its view", () => {
    // A "Saved" note and a link appear on the same screen, so two greens a
    // reader has to compare side by side is a defect, not a nuance. 60 degrees
    // is the separation the chosen pair has with room to spare; it exists to
    // fail a future edit that slides success back towards the link green.
    const apart = Math.abs(
      hue(value(tokens, "--color-success")) -
        hue(value(tokens, "--color-accent")),
    );
    expect(Math.min(apart, 360 - apart)).toBeGreaterThanOrEqual(60);
  });

  it("gives every speaker a distinct value", () => {
    const speakers = Array.from({ length: 8 }, (_, i) =>
      value(tokens, `--color-speaker-${i + 1}`),
    );
    expect(new Set(speakers).size).toBe(8);
  });
});

describe("the documented contrast table (#168)", () => {
  // The floors above pass while a documented figure goes stale, so the table
  // in DESIGN_PRINCIPLES.md is compared with the measurement itself.
  const principles = readFileSync(
    join(process.cwd(), "src/design", "DESIGN_PRINCIPLES.md"),
    "utf8",
  );
  const rows = [
    ...principles.matchAll(/^\| (.+?) +\| ([\d.]+):1 +\| ([\d.]+):1 +\|/gm),
  ];

  function worst(tokens: Record<string, string>, names: string[]): number {
    return Math.min(
      ...names.flatMap((name) =>
        SURFACES.map((surface) =>
          ratio(value(tokens, name), value(tokens, surface)),
        ),
      ),
    );
  }

  function measure(label: string, tokens: Record<string, string>): number {
    const fill = FILLS.find(([, i]) => label.startsWith(`\`${i}\` on `));
    if (fill) return ratio(value(tokens, fill[1]), value(tokens, fill[0]));
    if (label.startsWith("eight speakers"))
      return worst(
        tokens,
        Array.from({ length: 8 }, (_, i) => `--color-speaker-${i + 1}`),
      );
    const name = label.match(/^`(--color-[a-z-]+)`$/)?.[1];
    if (!name) throw new Error(`unrecognised table row: ${label}`);
    return worst(tokens, [name]);
  }

  it("finds the table", () => {
    expect(rows.length).toBeGreaterThanOrEqual(10);
  });

  it.each(rows.map((row) => [row[1]!, row[2]!, row[3]!]))(
    "%s matches its measurement",
    (label, paperFigure, inkFigure) => {
      expect(measure(label, paper).toFixed(2)).toBe(paperFigure);
      expect(measure(label, ink).toFixed(2)).toBe(inkFigure);
    },
  );
});

describe("boundaries that must be perceived (#149)", () => {
  it("draws the shared table cell grid with the strong border", () => {
    // The grid is what says which value belongs to which row and column. It is
    // a usage the token table cannot see, so it is pinned here: reverting it to
    // --color-border returns every table to a run of words with all tests green.
    const base = readFileSync(
      join(process.cwd(), "src/design", "base.css"),
      "utf8",
    );
    const cells = base.match(/th,\s*td\s*{([\s\S]*?)}/)?.[1] ?? "";
    expect(cells).toContain("border: 1px solid var(--color-control-border)");
  });
});
