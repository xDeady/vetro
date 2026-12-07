import { describe, it, expect, beforeEach } from 'vitest';
import { extensionStorage } from '../extensionStorage';

beforeEach(() => {
  chrome.storage.sync._reset();
  chrome.storage.sync.get.mockClear();
  chrome.storage.sync.set.mockClear();
  localStorage.clear();
});

describe('extensionStorage.set', () => {
  it('calls chrome.storage.sync.set when chrome API is available', async () => {
    await extensionStorage.set({ foo: 'bar' });
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({ foo: 'bar' });
  });
});

describe('extensionStorage.get', () => {
  it('calls chrome.storage.sync.get when chrome API is available', async () => {
    await extensionStorage.set({ x: 42 });
    const result = await extensionStorage.get(['x']);
    expect(result.x).toBe(42);
  });

  it('returns null for missing keys', async () => {
    const result = await extensionStorage.get(['missing']);
    expect(result.missing).toBeNull();
  });

  it('accepts a single string key', async () => {
    await extensionStorage.set({ y: 'hello' });
    const result = await extensionStorage.get('y');
    expect(result.y).toBe('hello');
  });
});
