import { siteHref } from "@/design/sites";
import { WAITLIST } from "@/lib/content";

export type WaitlistValues = {
  name: string;
  email: string;
  organization: string;
};

export type WaitlistResult =
  | { kind: "success" }
  | { kind: "invalid_name" }
  | { kind: "invalid_email" }
  | { kind: "rate_limited"; retryAfterSeconds: number | null }
  | { kind: "unreachable" }
  | { kind: "failed" };

// The control plane owns the endpoint; the marketing site only posts to it.
export const WAITLIST_ENDPOINT = `${siteHref("app")}/api/waitlist`;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* What the page sends and what each answer means, kept out of the component so
   every state is tested directly: this repository renders pages with
   react-dom/server and has no DOM test library (#155). */
export async function submitWaitlist(
  values: WaitlistValues,
  fetchImpl: typeof fetch = fetch,
): Promise<WaitlistResult> {
  if (!values.name.trim()) return { kind: "invalid_name" };
  if (!EMAIL.test(values.email.trim())) return { kind: "invalid_email" };

  let response: Response;
  try {
    response = await fetchImpl(WAITLIST_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        organization: values.organization.trim() || undefined,
      }),
    });
  } catch {
    return { kind: "unreachable" };
  }
  if (response.ok) return { kind: "success" };
  if (response.status === 429) {
    const header = response.headers.get("retry-after");
    const seconds = header === null ? null : Number(header);
    return {
      kind: "rate_limited",
      retryAfterSeconds:
        seconds !== null && Number.isFinite(seconds) && seconds > 0
          ? seconds
          : null,
    };
  }
  let code: unknown;
  try {
    code = ((await response.json()) as { error?: { code?: unknown } }).error
      ?.code;
  } catch {
    code = undefined;
  }
  if (code === "invalid_email") return { kind: "invalid_email" };
  if (code === "invalid_name") return { kind: "invalid_name" };
  return { kind: "failed" };
}

/* A wait the reader can act on, from the seconds the endpoint's Retry-After
   carries. Rounded generously: the exact figure is not useful and inviting a
   reader to time it would be false precision. */
export function humanWait(seconds: number): string {
  if (seconds < 90) return "a minute";
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 5400) return "an hour";
  return `${Math.round(seconds / 3600)} hours`;
}

export type WaitlistFeedback = {
  tone: "success" | "error";
  message: string;
  /** The field to mark invalid, when one caused the answer. */
  field?: "name" | "email";
};

export function waitlistFeedback(result: WaitlistResult): WaitlistFeedback {
  switch (result.kind) {
    case "success":
      return { tone: "success", message: WAITLIST.success };
    case "invalid_name":
      return { tone: "error", message: WAITLIST.invalidName, field: "name" };
    case "invalid_email":
      return { tone: "error", message: WAITLIST.invalidEmail, field: "email" };
    case "rate_limited":
      return {
        tone: "error",
        message:
          result.retryAfterSeconds === null
            ? WAITLIST.rateLimited
            : `${WAITLIST.rateLimited} ${WAITLIST.rateLimitedRetry(humanWait(result.retryAfterSeconds))}`,
      };
    case "unreachable":
      return { tone: "error", message: WAITLIST.unreachable };
    case "failed":
      return { tone: "error", message: WAITLIST.failed };
  }
}
