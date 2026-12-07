// Access to the WebExtensions API. Returns null outside the extension
// (plain web dev server, tests) so widgets can render a fallback.
export const getBrowserApi = () => {
  if (typeof chrome !== 'undefined' && chrome?.runtime?.id) return chrome;
  if (typeof browser !== 'undefined' && browser?.runtime?.id) return browser;
  return null;
};

// Request an optional permission from a user gesture. Resolves to true when granted
// (or when the permissions API is unavailable but the target API already exists).
export const requestPermission = async (name) => {
  const api = getBrowserApi();
  if (!api?.permissions?.request) return Boolean(api?.[name]);
  try {
    return await api.permissions.request({ permissions: [name] });
  } catch {
    return false;
  }
};
