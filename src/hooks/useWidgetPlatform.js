import { useState, useEffect } from 'react';
import { extensionStorage } from '../utils/extensionStorage';

const DEFAULT_WIDGET_PLATFORM = {
  mode: 'intabs',   // 'intabs' | 'sidebar' | 'dashboard' | 'tabaswidget'
  enabled: [],       // ordered list of widget IDs to show
  layout: {},        // dashboard grid positions: { [widgetId]: { col, row, w, h } }
  pinned: [],        // widget IDs pinned to the main panel (always visible)
};

export default function useWidgetPlatform() {
  const [widgetPlatform, setWidgetPlatform] = useState(DEFAULT_WIDGET_PLATFORM);

  useEffect(() => {
    extensionStorage.get(['widgetPlatform']).then((result) => {
      // Merge with defaults so configs saved by older versions gain new keys
      if (result.widgetPlatform) setWidgetPlatform({ ...DEFAULT_WIDGET_PLATFORM, ...result.widgetPlatform });
    });
  }, []);

  const updateWidgetPlatform = (updates) => {
    setWidgetPlatform((prev) => {
      const next = { ...prev, ...updates };
      extensionStorage.set({ widgetPlatform: next });
      return next;
    });
  };

  return { widgetPlatform, updateWidgetPlatform };
}
