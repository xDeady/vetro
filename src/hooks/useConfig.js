import { useState, useEffect } from 'react';
import defaultConfig from '../config/userconfig';

const STORAGE_KEY = 'startpage-config';
const ACTIVE_TAB_KEY = 'activeTabId';
const IMG_PREFIX = 'startpage-img-';

// Extract base64 data to separate localStorage keys before saving the config JSON.
// Replaces large data:... strings with a small '__local:key' reference.
function packConfig(config) {
  const packed = structuredClone(config);
  const blobs = {};

  if (packed.globalBackground?.startsWith('data:')) {
    blobs['global-bg'] = packed.globalBackground;
    packed.globalBackground = '__local:global-bg';
  }

  packed.tabs = (packed.tabs || []).map(tab => {
    if (tab.background_url?.startsWith('data:')) {
      const key = `tab-bg-${tab.id}`;
      blobs[key] = tab.background_url;
      return { ...tab, background_url: `__local:${key}` };
    }
    return tab;
  });

  return { packed, blobs };
}

// Resolve '__local:key' references back to actual data from localStorage.
function unpackConfig(config) {
  const unpacked = structuredClone(config);

  if (unpacked.globalBackground?.startsWith('__local:')) {
    const key = unpacked.globalBackground.replace('__local:', '');
    unpacked.globalBackground = localStorage.getItem(IMG_PREFIX + key) || '';
  }

  unpacked.tabs = (unpacked.tabs || []).map(tab => {
    if (tab.background_url?.startsWith('__local:')) {
      const key = tab.background_url.replace('__local:', '');
      return { ...tab, background_url: localStorage.getItem(IMG_PREFIX + key) || '' };
    }
    return tab;
  });

  return unpacked;
}

function saveToStorage(config) {
  const { packed, blobs } = packConfig(config);

  // Save blobs separately so they don't bloat the main JSON
  for (const [key, value] of Object.entries(blobs)) {
    try {
      localStorage.setItem(IMG_PREFIX + key, value);
    } catch (e) {
      console.warn(`Failed to save image "${key}" to localStorage:`, e);
    }
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(packed));
  } catch (e) {
    console.warn('Failed to save config to localStorage:', e);
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return unpackConfig(parsed);
  } catch {
    return null;
  }
}

const useConfig = () => {
  const [initialSaved] = useState(() => loadFromStorage());
  const [config, setConfig] = useState(() => {
    if (initialSaved) {
      return {
        ...defaultConfig,
        ...initialSaved,
        tabs: initialSaved.tabs || defaultConfig.tabs,
        // Deep-merge nested objects so new default keys survive old saves
        interface: { ...defaultConfig.interface, ...(initialSaved.interface || {}) },
      };
    }
    return defaultConfig;
  });

  const [activeTab, setActiveTab] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedTabId = localStorage.getItem(ACTIVE_TAB_KEY);
      const firstTab = config.tabs[0] || null;
      if (savedTabId && config.interface?.openLastVisitedTab) {
        const savedTab = config.tabs.find(tab => tab.id === savedTabId);
        setActiveTab(savedTab || firstTab);
      } else {
        setActiveTab(firstTab);
      }
    } catch {
      setActiveTab(config.tabs[0] || null);
    } finally {
      setIsLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const changeTab = (tab) => {
    if (!tab) return;
    setActiveTab(tab);
    try {
      if (config.interface?.openLastVisitedTab) {
        localStorage.setItem(ACTIVE_TAB_KEY, tab.id);
      }
    } catch (e) {
      console.warn('Failed to save active tab ID:', e);
    }
  };

  const updateConfig = (newConfig) => {
    setConfig(newConfig);
    saveToStorage(newConfig);
    if (newConfig.tabs) {
      const currentTab = newConfig.tabs.find(t => t.id === activeTab?.id);
      setActiveTab(currentTab || newConfig.tabs[0] || null);
    }
  };

  const resetToDefault = () => {
    setConfig(defaultConfig);
    setActiveTab(defaultConfig.tabs[0] || null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIVE_TAB_KEY);
      // Clean up stored images
      Object.keys(localStorage)
        .filter(k => k.startsWith(IMG_PREFIX))
        .forEach(k => localStorage.removeItem(k));
    } catch (e) {
      console.warn('Failed to clear storage:', e);
    }
  };

  return { config, activeTab, changeTab, updateConfig, resetToDefault, isLoading, isFirstRun: !initialSaved };
};

export default useConfig;
