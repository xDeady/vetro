// Unified storage: browser.storage.sync when available, localStorage otherwise.
const getAPI = () => {
  if (typeof chrome !== 'undefined' && chrome?.storage?.sync) return chrome.storage.sync;
  if (typeof browser !== 'undefined' && browser?.storage?.sync) return browser.storage.sync;
  return null;
};

const getLocalAPI = () => {
  if (typeof chrome !== 'undefined' && chrome?.storage?.local) return chrome.storage.local;
  if (typeof browser !== 'undefined' && browser?.storage?.local) return browser.storage.local;
  return null;
};

export const extensionStorage = {
  get: async (keys) => {
    const api = getAPI();
    if (api) return api.get(keys);
    const keyList = Array.isArray(keys) ? keys : [keys];
    return Object.fromEntries(
      keyList.map((k) => {
        try { return [k, JSON.parse(localStorage.getItem(`ext:${k}`))]; }
        catch { return [k, null]; }
      })
    );
  },

  set: async (items) => {
    const api = getAPI();
    if (api) return api.set(items);
    for (const [k, v] of Object.entries(items)) {
      localStorage.setItem(`ext:${k}`, JSON.stringify(v));
    }
  },

  // Large data (RSS caches etc.) — browser.storage.local has no 100KB sync quota.
  getLocal: async (keys) => {
    const api = getLocalAPI();
    if (api) return api.get(keys);
    const keyList = Array.isArray(keys) ? keys : [keys];
    return Object.fromEntries(
      keyList.map((k) => {
        try { return [k, JSON.parse(localStorage.getItem(`extl:${k}`))]; }
        catch { return [k, null]; }
      })
    );
  },

  setLocal: async (items) => {
    const api = getLocalAPI();
    if (api) return api.set(items);
    for (const [k, v] of Object.entries(items)) {
      localStorage.setItem(`extl:${k}`, JSON.stringify(v));
    }
  },
};
