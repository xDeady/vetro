// Unified storage: browser.storage.sync when available, localStorage otherwise.
const getAPI = () => {
  if (typeof chrome !== 'undefined' && chrome?.storage?.sync) return chrome.storage.sync;
  if (typeof browser !== 'undefined' && browser?.storage?.sync) return browser.storage.sync;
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
};
