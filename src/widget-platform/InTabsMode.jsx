import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import './InTabsMode.css';

// Widget launcher strip rendered at the bottom of every tab card.
// Each widget gets a compact tile; clicking a tile expands the widget
// into an overlay covering the card's content area.
function InTabsWidgets({ widgets }) {
  const [openId, setOpenId] = useState(null);

  if (!widgets || widgets.length === 0) return null;

  const open = widgets.find(w => w.id === openId) || null;

  return (
    <>
      <div className="intabs-tiles">
        {widgets.map(({ id, name, icon }) => {
          const Icon = Icons[icon] || Icons.Puzzle;
          return (
            <button
              key={id}
              className={`intabs-tiles__tile ${openId === id ? 'intabs-tiles__tile--active' : ''}`}
              onClick={() => setOpenId(prev => (prev === id ? null : id))}
              title={name}
            >
              <Icon size={20} />
              <span className="intabs-tiles__label">{name}</span>
            </button>
          );
        })}
      </div>

      {open && (
        <div className="intabs-overlay">
          <div className="intabs-overlay__header">
            <span className="intabs-overlay__title">{open.name}</span>
            <button
              className="intabs-overlay__close"
              onClick={() => setOpenId(null)}
              aria-label="Close widget"
            >
              <Icons.X size={14} />
            </button>
          </div>
          <div className="intabs-overlay__body">
            <open.Component />
          </div>
        </div>
      )}
    </>
  );
}

// Returns the widget launcher JSX — injected via TabCard's extraContent prop.
export function getInTabsContent(widgets) {
  if (!widgets || widgets.length === 0) return null;
  return <InTabsWidgets widgets={widgets} />;
}

// WidgetRuntime uses this in 'intabs' mode.
// It returns null itself — the content is provided to TabCard via the extraContent prop in App.jsx.
export default function InTabsMode() {
  return null;
}
