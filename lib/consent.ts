// The visitor's analytics choice, kept in localStorage (not a cookie). Until
// they choose, nothing optional loads. Shared by the banner, the analytics
// loader, the footer's "Privacy choices" link and the mobile search bar.
import { useSyncExternalStore } from 'react';

export type Consent = 'accepted' | 'rejected';

export const CONSENT_KEY = 'biq-consent';

const listeners = new Set<() => void>();
// Fallback when storage throws, so a choice still holds for this page view.
let memory: Consent | null = null;

export function readConsent(): Consent | null {
  try {
    const value = globalThis.localStorage?.getItem(CONSENT_KEY);
    return value === 'accepted' || value === 'rejected' ? value : null;
  } catch {
    // Storage blocked (private mode, sandboxed frame): treat as undecided.
    return null;
  }
}

/** Saves a choice, or clears it (null) so the banner asks again. */
export function writeConsent(value: Consent | null): void {
  try {
    if (value) globalThis.localStorage?.setItem(CONSENT_KEY, value);
    else globalThis.localStorage?.removeItem(CONSENT_KEY);
  } catch {
    // Nothing to persist to; the choice still applies until the page closes.
    memory = value;
  }
  listeners.forEach((listener) => listener());
}

function snapshot(): Consent | null {
  return readConsent() ?? memory;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab made the choice.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** The choice, or null when undecided. undefined on the server and during
 *  hydration, so nothing that depends on it renders until the browser knows. */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}
