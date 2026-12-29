'use client';

// Brings in the library's `declare global` for `window.artisynConsent`; erased at build.
import type {} from '@artisyn-harness/site-consent';

/** Withdraws analytics consent; the privacy page renders it only when the build has a container ID. */
export default function WithdrawButton() {
  return (
    <button
      type="button"
      className="button button-outline"
      onClick={() => window.artisynConsent?.withdraw()}
    >
      Withdraw consent
    </button>
  );
}
