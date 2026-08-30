import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import WaitlistPage from "@/app/waitlist/page";
import { textOf } from "./helpers/html";

const waitlistText = textOf(renderToStaticMarkup(<WaitlistPage />));

describe("waitlist page", () => {
  it("states that API access is not open and opening gradually", () => {
    expect(waitlistText).toMatch(/API is not open yet/i);
    expect(waitlistText).toMatch(/access is opening gradually/i);
  });

  it("plainly says that joining is not available on this site yet", () => {
    expect(waitlistText).toMatch(
      /way to join is not available on this site yet/i,
    );
    expect(waitlistText).not.toContain("<form");
  });
});
