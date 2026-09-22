import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The design system's interaction and motion contract (#167). These are read
// from the committed CSS so deleting the guard, the forced-colours block or
// the print treatment fails here rather than on a printed page or in a
// high-contrast browser.

function design(file: string): string {
  return readFileSync(join(process.cwd(), "src/design", file), "utf8");
}

const tokens = design("tokens.css");
const base = design("base.css");
const chrome = design("site-chrome.module.css");

describe("interaction states and restrained motion (#167)", () => {
  it("keeps duration and easing in tokens and spends them on control states", () => {
    expect(tokens).toContain("--duration-fast:");
    expect(tokens).toContain("--ease-standard:");
    expect(chrome).toContain("var(--duration-fast)");
    expect(chrome).toContain("var(--ease-standard)");
  });

  it("stops every animation and transition under reduced motion in one guard", () => {
    const guard =
      base.match(
        /@media \(prefers-reduced-motion: reduce\) {([\s\S]*?)\n}/,
      )?.[1] ?? "";
    expect(guard).toContain("animation-duration: 0.01ms !important");
    expect(guard).toContain("animation-iteration-count: 1 !important");
    expect(guard).toContain("transition-duration: 0.01ms !important");
  });

  it("gives a prose link a hover state and leaves a control its own contract", () => {
    expect(base).toContain("a:not([class]):hover");
    const hover =
      chrome.match(
        /\.button:hover,\n\.buttonSecondary:hover {([\s\S]*?)}/,
      )?.[1] ?? "";
    expect(hover).toContain("border-color: var(--color-text)");
    expect(hover).not.toContain("underline");
  });

  it("keeps borders and the focus ring visible in forced colours", () => {
    const forced =
      base.match(/@media \(forced-colors: active\) {([\s\S]*?)\n}/)?.[1] ?? "";
    expect(forced).toContain("outline: 3px solid Highlight");
    expect(forced).toContain("CanvasText");
    expect(chrome).toContain("@media (forced-colors: active)");
    expect(chrome).toContain("border: 1px solid ButtonText");
  });

  it("prints the paper surfaces without chrome and with external addresses", () => {
    const print = base.match(/@media print {([\s\S]*?)\n}/)?.[1] ?? "";
    expect(print).toContain("[data-site-chrome] {\n    display: none;");
    expect(print).not.toMatch(/(?:^|[},])\s*(?:header|footer)\s*[,{]/);
    expect(print).toContain("background: #fff");
    expect(print).toContain('a[href^="http"]::after');
    expect(print).toContain('content: " (" attr(href) ")";');
  });
});
