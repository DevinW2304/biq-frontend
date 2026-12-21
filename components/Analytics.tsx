'use client';

// Loads Umami only once the visitor has accepted, and only when a site id is
// set (NEXT_PUBLIC_UMAMI_WEBSITE_ID). Query strings are left out of page
// views, so what someone typed into search isn't recorded.
import Script from 'next/script';
import { useEffect } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { useConsent } from '@/lib/consent';
import { outboundUrl, track, UMAMI_SRC, UMAMI_WEBSITE_ID } from '@/lib/analytics';
import { SITE_URL } from '@/lib/site';

export function Analytics() {
  const consent = useConsent();
  const allowed = consent === 'accepted' && UMAMI_WEBSITE_ID !== '';

  useEffect(() => {
    if (!allowed) return;
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      const url = link ? outboundUrl(link.getAttribute('href') ?? '', window.location.href) : null;
      if (url) track('outbound_click', { url });
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [allowed]);

  if (!allowed) return null;
  return (
    <Script
      src={UMAMI_SRC}
      data-website-id={UMAMI_WEBSITE_ID}
      data-domains={new URL(SITE_URL).host}
      data-exclude-search="true"
      strategy="afterInteractive"
    />
  );
}

/** Vercel Speed Insights (page-load timings), also only after consent. */
export function SpeedInsightsWhenAllowed() {
  return useConsent() === 'accepted' ? <SpeedInsights /> : null;
}
