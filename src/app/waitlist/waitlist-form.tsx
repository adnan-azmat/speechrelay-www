"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import chrome from "@/design/site-chrome.module.css";
import { WAITLIST } from "@/lib/content";
import {
  submitWaitlist,
  waitlistFeedback,
  type WaitlistResult,
} from "@/lib/waitlist";
import styles from "./waitlist-form.module.css";

/* The one interactive part of the marketing site besides the recorded
   transcript: it posts to the control plane's waitlist endpoint and reports
   every answer in words. The values stay in state through every failure, so a
   reader can correct and submit again without retyping (#155). One submission
   is in flight at a time and each is bounded, so the button always comes back
   (#293). */
export function WaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<WaitlistResult | null>(null);
  // Set synchronously, so a second Enter or click before React re-renders the
  // button cannot start an overlapping POST.
  const inFlight = useRef<AbortController | null>(null);
  const feedback = result ? waitlistFeedback(result) : null;

  useEffect(() => () => inFlight.current?.abort(), []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const controller = new AbortController();
    inFlight.current = controller;
    setPending(true);
    setResult(null);
    const answer = await submitWaitlist({ name, email, organization }, fetch, {
      signal: controller.signal,
    });
    if (controller.signal.aborted) return;
    inFlight.current = null;
    setResult(answer);
    setPending(false);
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor="waitlist-name">{WAITLIST.nameLabel}</label>
        <input
          id="waitlist-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={feedback?.field === "name" ? true : undefined}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="waitlist-email">{WAITLIST.emailLabel}</label>
        <input
          id="waitlist-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={feedback?.field === "email" ? true : undefined}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="waitlist-organization">
          {WAITLIST.organizationLabel}
        </label>
        <input
          id="waitlist-organization"
          name="organization"
          type="text"
          autoComplete="organization"
          value={organization}
          onChange={(event) => setOrganization(event.target.value)}
        />
      </div>
      {/* aria-disabled rather than disabled: a disabled button drops keyboard
          focus to the page, and the in-flight guard already refuses a second
          submission. */}
      <button
        className={chrome.button}
        type="submit"
        aria-disabled={pending ? true : undefined}
      >
        {pending ? WAITLIST.pending : WAITLIST.submit}
      </button>
      {feedback ? (
        <p
          className={styles[feedback.tone]}
          role={feedback.tone === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
