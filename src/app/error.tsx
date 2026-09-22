"use client";

import Link from "next/link";
import { useEffect } from "react";
import chrome from "@/design/site-chrome.module.css";

// Every site gets a designed error boundary, so an unexpected failure never
// falls through to the framework's default screen (#167). The message is the
// same in development and production: it says what happened and what to do,
// without an apology and without leaking a server detail.
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section aria-labelledby="error-heading">
      <h1 id="error-heading">This page could not be shown</h1>
      <p>
        The page stopped before it finished loading. Trying again often works.
      </p>
      <p className={chrome.actions}>
        <button className={chrome.button} type="button" onClick={() => retry()}>
          Try again
        </button>
        <Link className={chrome.buttonSecondary} href="/">
          Back to the home page
        </Link>
      </p>
    </section>
  );
}
