import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CONSENT_KEY, readConsent, writeConsent } from './consent';

function fakeStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  };
}

describe('consent', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: fakeStorage(), configurable: true });
  });
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'localStorage');
  });

  it('is undecided until a choice is saved', () => {
    expect(readConsent()).toBeNull();
  });

  it('remembers accept and reject', () => {
    writeConsent('accepted');
    expect(readConsent()).toBe('accepted');
    writeConsent('rejected');
    expect(readConsent()).toBe('rejected');
  });

  it('clearing the choice asks again', () => {
    writeConsent('accepted');
    writeConsent(null);
    expect(readConsent()).toBeNull();
  });

  it('ignores anything else stored under the key', () => {
    localStorage.setItem(CONSENT_KEY, 'yes please');
    expect(readConsent()).toBeNull();
  });
});
