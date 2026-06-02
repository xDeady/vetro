import { describe, it, expect } from 'vitest';

describe('vitest setup', () => {
  it('globals work', () => {
    expect(1 + 1).toBe(2);
  });

  it('chrome mock is available', () => {
    expect(chrome.storage.sync.get).toBeDefined();
  });
});
