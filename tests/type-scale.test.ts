import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The type scale is a stated progression (#113), and base.css has to consume
// the weight, tracking and leading tokens rather than falling back on browser
// defaults. Both claims are read from the committed CSS so an edit that
// abandons either one fails here.

const tokens = readFileSync(
  join(process.cwd(), "src/design/tokens.css"),
  "utf8",
);
const base = readFileSync(join(process.cwd(), "src/design/base.css"), "utf8");

function rem(token: string): number {
  const match = tokens.match(new RegExp(`${token}:\\s*([0-9.]+)rem`));
  if (!match) throw new Error(`no ${token} in tokens.css`);
  return Number(match[1]);
}

describe("type scale (#113)", () => {
  it("steps by the stated 1.25 from the body size up", () => {
    const steps = [
      "--text-base",
      "--text-lg",
      "--text-xl",
      "--text-2xl",
      "--text-3xl",
    ];
    for (let i = 1; i < steps.length; i++)
      expect(rem(steps[i]!) / rem(steps[i - 1]!)).toBeCloseTo(1.25, 3);
  });

  it("reaches a display size that caps the scale", () => {
    expect(tokens).toMatch(/--text-display:\s*clamp\(/);
    expect(tokens).toMatch(/--text-display:.*3\.0518rem/);
  });

  it("sets headings from the weight, tracking and leading tokens", () => {
    for (const token of [
      "--weight-body",
      "--weight-heading",
      "--weight-display",
      "--tracking-heading",
      "--tracking-display",
      "--leading-body",
      "--leading-heading",
      "--leading-display",
    ]) {
      expect(tokens, token).toContain(`${token}:`);
      expect(base, token).toContain(`var(${token})`);
    }
  });
});
