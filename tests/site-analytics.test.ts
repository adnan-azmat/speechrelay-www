import { describe, expect, it } from "vitest";
import {
  ANALYTICS_SCRIPT,
  recordedEvent,
  recordedUrl,
} from "@/design/site-analytics";

// The privacy policy promises that query strings are not recorded and that
// page addresses with a session identifier are shortened (#313).
const SESSIONS = ["/dashboard/sessions/[sessionId]"];

describe("visitor statistics", () => {
  it("loads its script from this origin", () => {
    expect(ANALYTICS_SCRIPT).toMatch(/^\/_vercel\/insights\//);
  });

  it("drops the query string and fragment on every page", () => {
    expect(
      recordedUrl(
        "https://www.speechrelay.online/waitlist?email=a@b.c#form",
        [],
      ),
    ).toBe("https://www.speechrelay.online/waitlist");
  });

  it("shortens an identifier route, including the paths below it", () => {
    const app = "https://app.speechrelay.online";
    expect(recordedUrl(`${app}/dashboard/sessions/abc-123?t=1`, SESSIONS)).toBe(
      `${app}/dashboard/sessions/[sessionId]`,
    );
    expect(
      recordedUrl(`${app}/dashboard/sessions/abc-123/audio`, SESSIONS),
    ).toBe(`${app}/dashboard/sessions/[sessionId]/audio`);
  });

  it("leaves other paths, and the bare collection, as they are", () => {
    const app = "https://app.speechrelay.online";
    for (const path of [
      "/dashboard",
      "/dashboard/sessions",
      "/dashboard/sessions/",
    ]) {
      expect(recordedUrl(`${app}${path}`, SESSIONS)).toBe(`${app}${path}`);
    }
    expect(recordedUrl(`${app}/dashboard/keys/abc`, SESSIONS)).toBe(
      `${app}/dashboard/keys/abc`,
    );
  });

  it("sends page views only", () => {
    const url = "https://app.speechrelay.online/dashboard/sessions/abc?x=1";
    expect(recordedEvent({ type: "event", url }, SESSIONS)).toBeNull();
    expect(recordedEvent({ type: "pageview", url }, SESSIONS)).toEqual({
      type: "pageview",
      url: "https://app.speechrelay.online/dashboard/sessions/[sessionId]",
    });
  });
});
