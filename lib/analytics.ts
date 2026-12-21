// Analytics: Umami (cookieless), loaded only after the visitor accepts
// (components/Analytics.tsx). track() is safe to call anywhere: before
// consent, without a site id or on the server it does nothing.
//
// Events, besides Umami's own page views (which give views per player and
// team by URL):
//   search_select   a player or team picked from search {kind, id}
//   search_submit   a search sent to the results page {from}
//   cta_click       a call to action, via data-umami-event attributes {cta}
//   outbound_click  a link to another site {url}

export const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || '';
export const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js';

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

export function track(event: string, data?: EventData): void {
  if (typeof window === 'undefined') return;
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}

/** The link's address when it leaves this site, else null. */
export function outboundUrl(href: string, here: string): string | null {
  try {
    const url = new URL(href, here);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.host === new URL(here).host ? null : url.href;
  } catch {
    return null;
  }
}
