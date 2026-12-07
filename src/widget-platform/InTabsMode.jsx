import React from 'react';

// Returns widget panels styled as tab categories — injected via TabCard's extraContent prop.
export function getInTabsContent(widgets) {
  if (!widgets || widgets.length === 0) return null;
  return (
    <>
      {widgets.map(({ id, name, Component }) => (
        <div key={id} className="tab-card__category">
          <h3
            className="tab-card__category-title"
            style={{ borderLeftColor: 'var(--gl-border-med)' }}
          >
            {name}
          </h3>
          <Component />
        </div>
      ))}
    </>
  );
}

// WidgetRuntime uses this in 'intabs' mode.
// It returns null itself — the content is provided to TabCard via the extraContent prop in App.jsx.
export default function InTabsMode() {
  return null;
}
