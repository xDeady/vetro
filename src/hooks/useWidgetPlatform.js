import { useState, useEffect } from 'react';
import { extensionStorage } from '../utils/extensionStorage';

const DEFAULT_WIDGET_PLATFORM = {
  mode: 'intabs',   // 'intabs' | 'sidebar' | 'dashboard' | 'tabaswidget'
  enabled: [],       // ordered list of widget IDs to show
  layout: {},        // dashboard grid positions: { [widgetId]: { col, row, w, h } }
};

export default function useWidgetPlatform() {
  const [widgetPlatform, setWidgetPlatform] = useState(DEFAULT_WIDGET_PLATFORM);

  useEffect(() => {
    extensionStorage.get(['widgetPlatform']).then((result) => {
      if (result.widgetPlatform) setWidgetPlatform(result.widgetPlatform);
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
