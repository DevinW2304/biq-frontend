'use client';

// Phones only: once the hero search has scrolled away, a small bar at the
// bottom brings it back. It stays hidden while the hero search, the starting
// five or the footer is on screen, and while the cookie banner is asking, so
// it never sits on the court, the page's end or the banner.
import { useEffect, useState } from 'react';
import { useConsent } from '@/lib/consent';

export function MobileSearchBar({ searchId }: { searchId: string }) {
  const [blocked, setBlocked] = useState(true);
  const consent = useConsent();

  useEffect(() => {
    const targets = [
      document.getElementById(searchId),
      document.querySelector('.biq-five'),
      document.querySelector('footer'),
    ].filter((el): el is Element => el !== null);
    if (targets.length === 0 || !('IntersectionObserver' in window)) return;

    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setBlocked(onScreen.size > 0);
    });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [searchId]);

  // Hidden until the browser knows the consent state, and while the banner is up.
  if (blocked || consent === undefined || consent === null) return null;

  function focusSearch() {
    const input = document.getElementById(searchId)?.querySelector('input');
    if (!input) return;
    input.scrollIntoView({ block: 'center' });
    // In the tap itself, so phones open the keyboard.
    input.focus({ preventScroll: true });
  }

  return (
    <div className="biq-mobile-cta">
      <button
        type="button"
        className="biq-btn"
        onClick={focusSearch}
        data-umami-event="cta_click"
        data-umami-event-cta="mobile_search"
      >
        Search a player
      </button>
    </div>
  );
}
