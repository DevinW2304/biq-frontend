'use client';

// Asks once, at the bottom of the screen, whether analytics may load. Both
// answers are the same size and style, so saying no is as easy as yes. The
// footer's "Privacy choices" clears the answer and brings this back.
import Link from 'next/link';
import { useConsent, writeConsent } from '@/lib/consent';

export function ConsentBanner() {
  // undefined until the browser has read the saved choice: render nothing,
  // so a returning visitor never sees it flash.
  if (useConsent() !== null) return null;

  return (
    <section className="biq-consent" aria-label="Analytics choice">
      <p>
        BIQ sets no cookies. With your OK, it counts visits with privacy-friendly analytics.{' '}
        <Link href="/privacy" className="biq-link">
          Privacy policy
        </Link>
      </p>
      <div className="biq-consent-actions">
        <button type="button" className="biq-btn-ghost biq-btn-sm" onClick={() => writeConsent('accepted')}>
          Accept
        </button>
        <button type="button" className="biq-btn-ghost biq-btn-sm" onClick={() => writeConsent('rejected')}>
          Reject non-essential
        </button>
      </div>
    </section>
  );
}

/** Footer link that clears the saved choice, so the banner asks again. */
export function PrivacyChoicesButton() {
  return (
    <button type="button" className="biq-footer-link" onClick={() => writeConsent(null)}>
      Privacy choices
    </button>
  );
}
