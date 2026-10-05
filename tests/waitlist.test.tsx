import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import WaitlistPage from "@/app/waitlist/page";
import { WAITLIST } from "@/lib/content";
import {
  humanWait,
  submitWaitlist,
  waitlistFeedback,
  WAITLIST_DEADLINE_MS,
  WAITLIST_ENDPOINT,
} from "@/lib/waitlist";
import { textOf } from "./helpers/html";

const pageHtml = renderToStaticMarkup(<WaitlistPage />);
const pageText = textOf(pageHtml);
const values = {
  name: "Ada Lovelace",
  email: "ada@example.test",
  organization: "",
};

function answer(
  status: number,
  body: unknown = {},
  headers: Record<string, string> = {},
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("waitlist page", () => {
  it("offers a form with name, email and an optional organization", () => {
    expect(pageText).toMatch(/Not open yet/i);
    expect(pageText).toMatch(/access is opening gradually/i);
    expect(pageText).not.toMatch(/way to join is not available/i);
    expect(pageHtml).toContain('name="name"');
    expect(pageHtml).toContain('name="email"');
    expect(pageHtml).toContain('name="organization"');
    expect(pageHtml).toContain('type="submit"');
    expect(pageText).toContain(WAITLIST.organizationLabel);
  });

  it("promises no date, position, queue length or reply", () => {
    const copy = [
      pageText,
      ...Object.values(WAITLIST).filter((value) => typeof value === "string"),
    ].join("\n");
    const forbidden = [
      /\bqueue\b/i,
      /\bposition\b/i,
      /\bdate\b/i,
      /\bwe(?:'| wi)ll contact\b/i,
      /\bsoon\b/i,
      /\bwithin\b/i,
      /\bweeks?\b/i,
    ];
    for (const pattern of forbidden)
      expect(copy, `waitlist copy matched ${pattern}`).not.toMatch(pattern);
  });
});

describe("submitWaitlist", () => {
  it("posts the trimmed values to the control endpoint", async () => {
    const request = vi.fn<typeof fetch>();
    request.mockResolvedValue(answer(200, { ok: true }));

    await expect(
      submitWaitlist(
        {
          name: " Ada ",
          email: " ADA@example.test ",
          organization: " Engines ",
        },
        request,
      ),
    ).resolves.toEqual({ kind: "success" });
    expect(request).toHaveBeenCalledOnce();
    const [url, init] = request.mock.calls[0]!;
    expect(url).toBe(`${WAITLIST_ENDPOINT}`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      name: "Ada",
      email: "ADA@example.test",
      organization: "Engines",
    });
  });

  it("rejects a blank name and a malformed address before any request", async () => {
    const request = vi.fn<typeof fetch>();

    await expect(
      submitWaitlist({ ...values, name: "   " }, request),
    ).resolves.toEqual({ kind: "invalid_name" });
    await expect(
      submitWaitlist({ ...values, email: "not an address" }, request),
    ).resolves.toEqual({ kind: "invalid_email" });
    expect(request).not.toHaveBeenCalled();
  });

  it("maps the server's refusals and failures", async () => {
    const invalidEmail = vi.fn<typeof fetch>();
    invalidEmail.mockResolvedValue(
      answer(400, { error: { code: "invalid_email", message: "bad" } }),
    );
    await expect(submitWaitlist(values, invalidEmail)).resolves.toEqual({
      kind: "invalid_email",
    });

    const invalidName = vi.fn<typeof fetch>();
    invalidName.mockResolvedValue(
      answer(400, { error: { code: "invalid_name", message: "bad" } }),
    );
    await expect(submitWaitlist(values, invalidName)).resolves.toEqual({
      kind: "invalid_name",
    });

    const broken = vi.fn<typeof fetch>();
    broken.mockResolvedValue(
      answer(500, { error: { code: "server_error", message: "bad" } }),
    );
    await expect(submitWaitlist(values, broken)).resolves.toEqual({
      kind: "failed",
    });
  });

  it("carries the Retry-After wait, and survives its absence", async () => {
    const limited = vi.fn<typeof fetch>();
    limited.mockResolvedValue(answer(429, {}, { "retry-after": "3600" }));
    await expect(submitWaitlist(values, limited)).resolves.toEqual({
      kind: "rate_limited",
      retryAfterSeconds: 3600,
    });

    const withoutHeader = vi.fn<typeof fetch>();
    withoutHeader.mockResolvedValue(answer(429));
    await expect(submitWaitlist(values, withoutHeader)).resolves.toEqual({
      kind: "rate_limited",
      retryAfterSeconds: null,
    });
  });

  it("reports an unreachable server as itself, not as a failed signup", async () => {
    const down = vi.fn<typeof fetch>();
    down.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(submitWaitlist(values, down)).resolves.toEqual({
      kind: "unreachable",
    });
  });
});

describe("submitWaitlist under a stalled answer (#293)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  // A transport that ignores its abort signal, so only the race can end it.
  const never = () => new Promise<never>(() => {});

  it("settles a request that never answers as unknown at the deadline, and aborts it", async () => {
    vi.useFakeTimers();
    const stalled = vi.fn<typeof fetch>(never);

    let settled: unknown;
    void submitWaitlist(values, stalled).then((result) => (settled = result));
    await vi.advanceTimersByTimeAsync(WAITLIST_DEADLINE_MS - 1);
    expect(settled).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);

    expect(settled).toEqual({ kind: "unknown" });
    expect(stalled.mock.calls[0]![1]?.signal?.aborted).toBe(true);
  });

  it("settles a refusal whose body never arrives as failed", async () => {
    vi.useFakeTimers();
    const refused = new Response(null, { status: 500 });
    vi.spyOn(refused, "json").mockImplementation(never);
    const request = vi.fn<typeof fetch>().mockResolvedValue(refused);

    const result = submitWaitlist(values, request);
    await vi.advanceTimersByTimeAsync(WAITLIST_DEADLINE_MS);

    await expect(result).resolves.toEqual({ kind: "failed" });
  });

  it("stops at once when the caller aborts, as when the form unmounts", async () => {
    const caller = new AbortController();
    const request = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise((_resolve, reject) =>
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError")),
          ),
        ),
    );

    const result = submitWaitlist(values, request, { signal: caller.signal });
    caller.abort();

    await expect(result).resolves.toEqual({ kind: "unknown" });
  });

  it("never reports an unconfirmed answer as a failed signup", () => {
    const feedback = waitlistFeedback({ kind: "unknown" });
    expect(feedback.tone).toBe("info");
    expect(feedback.message).toBe(WAITLIST.unknown);
    expect(feedback.message).not.toMatch(/fail|went wrong|not recorded/i);
    expect(feedback.message).toMatch(/may or may not be recorded/);
    expect(feedback.message).toMatch(/Submitting again is safe/);
  });
});

describe("waitlistFeedback", () => {
  it("names each answer and marks the field that caused it", () => {
    expect(waitlistFeedback({ kind: "success" })).toEqual({
      tone: "success",
      message: WAITLIST.success,
    });
    expect(waitlistFeedback({ kind: "invalid_email" })).toMatchObject({
      tone: "error",
      field: "email",
    });
    expect(waitlistFeedback({ kind: "invalid_name" })).toMatchObject({
      tone: "error",
      field: "name",
    });
    expect(waitlistFeedback({ kind: "unreachable" }).message).toBe(
      WAITLIST.unreachable,
    );
    expect(waitlistFeedback({ kind: "failed" }).message).toBe(WAITLIST.failed);
  });

  it("turns Retry-After seconds into a wait a reader can act on", () => {
    expect(
      waitlistFeedback({ kind: "rate_limited", retryAfterSeconds: 3600 })
        .message,
    ).toContain("an hour");
    expect(
      waitlistFeedback({ kind: "rate_limited", retryAfterSeconds: null })
        .message,
    ).toBe(WAITLIST.rateLimited);
  });
});

describe("humanWait", () => {
  it("rounds to a unit a person can gauge", () => {
    expect(humanWait(30)).toBe("a minute");
    expect(humanWait(300)).toBe("5 minutes");
    expect(humanWait(3600)).toBe("an hour");
    expect(humanWait(7200)).toBe("2 hours");
  });
});
