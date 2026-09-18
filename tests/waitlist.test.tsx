import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import WaitlistPage from "@/app/waitlist/page";
import { textOf } from "./helpers/html";

const waitlistText = textOf(renderToStaticMarkup(<WaitlistPage />));

describe("waitlist page", () => {
  it("uses the shared not-open vocabulary and says access is opening gradually", () => {
    expect(waitlistText).toMatch(/Not open yet/i);
    expect(waitlistText).toMatch(/access is opening gradually/i);
  });

  it("plainly says that joining is not available on this site yet", () => {
    expect(waitlistText).toMatch(
      /way to join is not available on this site yet/i,
    );
    expect(waitlistText).not.toContain("<form");
  });
});
