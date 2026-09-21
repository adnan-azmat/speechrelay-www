"use client";

import { useState, type FormEvent } from "react";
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
   reader can correct and submit again without retyping (#155). */
export function WaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<WaitlistResult | null>(null);
  const feedback = result ? waitlistFeedback(result) : null;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setResult(await submitWaitlist({ name, email, organization }));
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
      <button className={chrome.button} type="submit" disabled={pending}>
        {pending ? WAITLIST.pending : WAITLIST.submit}
      </button>
      {feedback ? (
        <p
          className={
            feedback.tone === "success" ? styles.success : styles.error
          }
          role={feedback.tone === "success" ? "status" : "alert"}
        >
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
