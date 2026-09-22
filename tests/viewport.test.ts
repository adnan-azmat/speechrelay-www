import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { viewport } from "@/app/layout";

// The browser colour contract (#193): the layout tells the browser which
// colour the page is, and the only authority for that colour is tokens.css.
// The two are compared here so an edit to either one cannot leave the address
// bar painted the wrong colour.

const tokens = readFileSync(
  join(process.cwd(), "src/design/tokens.css"),
  "utf8",
);

function tokenValue(selector: string, name: string): string {
  const start = tokens.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`no ${selector} block in tokens.css`);
  const body = tokens.slice(start, tokens.indexOf("\n}", start));
  const match = body.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6});`));
  if (!match) throw new Error(`tokens.css defines no ${name} in ${selector}`);
  return match[1]!;
}

describe("browser colour contract (#193)", () => {
  it("paints the browser chrome with the paper page's background", () => {
    expect(viewport.themeColor).toBe(tokenValue(":root", "--color-bg"));
  });

  it("tells the platform the page is light, whatever the system setting is", () => {
    expect(viewport.colorScheme).toBe("light");
  });
});
