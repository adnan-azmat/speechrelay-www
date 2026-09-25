import { describe, expect, it } from "vitest";
import { STRICT_CSP } from "../csp-policy.mjs";
import nextConfig from "../next.config";
import { WAITLIST_ENDPOINT } from "../src/lib/waitlist";

// The header rules are the whole product of #125 and #160; assert on the config
// the server actually serves rather than on a copy of the strings.
async function headerRules() {
  return (await nextConfig.headers?.()) ?? [];
}

function valueOf(
  rules: Awaited<ReturnType<typeof headerRules>>,
  key: string,
): string | undefined {
  for (const rule of rules) {
    const header = rule.headers.find(
      (h) => h.key.toLowerCase() === key.toLowerCase(),
    );
    if (header) return header.value;
  }
  return undefined;
}

function scriptDirective(csp: string | undefined): string {
  return (
    csp
      ?.split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("script-src")) ?? ""
  );
}

describe("security response headers (#125)", () => {
  it("sets the response hardening headers", async () => {
    const rules = await headerRules();
    expect(valueOf(rules, "X-Content-Type-Options")).toBe("nosniff");
    expect(valueOf(rules, "Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(valueOf(rules, "X-Frame-Options")).toBe("DENY");
    expect(valueOf(rules, "Permissions-Policy")).toContain("camera=()");
    expect(valueOf(rules, "Permissions-Policy")).toContain("microphone=()");
  });

  it("sets HSTS with includeSubDomains and without preload", async () => {
    const hsts = valueOf(await headerRules(), "Strict-Transport-Security");
    expect(hsts).toContain("includeSubDomains");
    expect(hsts).not.toContain("preload");
  });

  it("enforces frame-ancestors and no inline script in the enforced CSP", async () => {
    const csp = valueOf(await headerRules(), "Content-Security-Policy");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("sends no report-only policy, since the strict one is enforced (#228)", async () => {
    expect(
      valueOf(await headerRules(), "Content-Security-Policy-Report-Only"),
    ).toBeUndefined();
  });
});

describe("the enforced page policy (#228)", () => {
  // The report-only policy never saw this: nothing submitted the form while
  // it was on, and an enforced connect-src without the app blocks the post.
  it("lets the waitlist form reach its endpoint", () => {
    const connect = STRICT_CSP.find((directive) =>
      directive.startsWith("connect-src"),
    );
    expect(connect?.split(" ")).toContain(new URL(WAITLIST_ENDPOINT).origin);
  });
});

describe("static document caching (#160)", () => {
  it("lets the browser reuse prerendered documents with revalidation", async () => {
    const rules = await headerRules();
    const cache = valueOf(rules, "Cache-Control");
    expect(cache).toContain("max-age=300");
    expect(cache).toContain("stale-while-revalidate");
    expect(cache).not.toContain("must-revalidate");
    expect(cache).not.toContain("no-store");
  });

  it("does not override hashed asset caching", async () => {
    const rules = await headerRules();
    expect(
      rules.every((rule) => rule.source.includes("(?!_next/static)")),
    ).toBe(true);
  });
});
