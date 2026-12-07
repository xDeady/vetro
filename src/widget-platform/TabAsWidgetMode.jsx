import React from 'react';

// Provides widget JSX for the TabCard's widgetContent prop.
// Usage: pass the result of getWidgetContent() as widgetContent to TabCarousel.
function getWidgetContent(activeTab, widgets) {
  if (!activeTab?.widgetId) return null;
  const descriptor = widgets.find((w) => w.id === activeTab.widgetId);
  if (!descriptor) return null;
  const { Component } = descriptor;
  return <Component />;
}

// TabAsWidgetMode itself renders nothing — wiring happens in WidgetRuntime / App.jsx.
function TabAsWidgetMode() {
  return null;
}

TabAsWidgetMode.getWidgetContent = getWidgetContent;

export default TabAsWidgetMode;
