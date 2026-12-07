import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Mock browser.storage.sync (Chrome/Firefox extension API)
const makeStorageMock = () => {
  const store = {};
  return {
    get: vi.fn((keys) => {
      const keyList = Array.isArray(keys) ? keys : [keys];
      return Promise.resolve(
        Object.fromEntries(keyList.map((k) => [k, store[k] ?? null]))
      );
    }),
    set: vi.fn((items) => {
      Object.assign(store, items);
      return Promise.resolve();
    }),
    _store: store,
    _reset: () => { Object.keys(store).forEach((k) => delete store[k]); },
  };
};

global.chrome = {
  storage: {
    sync: makeStorageMock(),
    local: makeStorageMock(),
  },
};

// Firefox WebExtensions API alias
global.browser = global.chrome;

// Clear all mock call histories between tests so counts don't bleed across tests
afterEach(() => {
  vi.clearAllMocks();
});
