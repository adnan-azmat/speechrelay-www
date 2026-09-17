import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import { ROUTES } from "@/lib/routes";

describe("redirects (#118)", () => {
  it("sends the playground's old waitlist link to the waitlist page for good", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    expect(redirects).toContainEqual({
      source: "/api-waitlist",
      destination: "/waitlist",
      permanent: true,
    });
    expect(ROUTES).toContain("/waitlist");
  });
});
