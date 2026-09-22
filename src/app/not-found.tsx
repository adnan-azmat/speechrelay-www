import Link from "next/link";
import chrome from "@/design/site-chrome.module.css";

// A branded 404 replaces Next's stock "This page could not be found." body. It
// renders inside the root layout, so the chrome above and below it is the
// site's own (#167).
export default function NotFound() {
  return (
    <section aria-labelledby="not-found-heading">
      <h1 id="not-found-heading">That page does not exist</h1>
      <p>
        The address you followed is not one of this site&apos;s pages. It may
        have been mistyped, or the page may have moved.
      </p>
      <p>
        <Link className={chrome.button} href="/">
          Back to the home page
        </Link>
      </p>
    </section>
  );
}
