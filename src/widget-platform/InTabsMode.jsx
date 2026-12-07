import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import './InTabsMode.css';

// Widget launcher strip rendered at the bottom of every tab card.
// Each widget gets a compact tile; clicking a tile expands the widget
// into an overlay covering the card's content area. The pin button pulls
// the widget out onto the main panel.
function InTabsWidgets({ widgets, pinned = [], onTogglePin }) {
  const { t } = useLocale();
  const [openId, setOpenId] = useState(null);

  if (!widgets || widgets.length === 0) return null;

  const open = widgets.find(w => w.id === openId) || null;
  const openPinned = open ? pinned.includes(open.id) : false;

  const pinTitle = (isPinned) =>
    isPinned ? t('widgets.common.unpin') : t('widgets.common.pin');

  return (
    <>
      <div className="intabs-tiles">
        {widgets.map(({ id, name, icon }) => {
          const Icon = Icons[icon] || Icons.Puzzle;
          const isPinned = pinned.includes(id);
          return (
            <div
              key={id}
              role="button"
              tabIndex={0}
              className={`intabs-tiles__tile ${openId === id ? 'intabs-tiles__tile--active' : ''}`}
              onClick={() => setOpenId(prev => (prev === id ? null : id))}
              onKeyDown={(e) => e.key === 'Enter' && setOpenId(prev => (prev === id ? null : id))}
              title={name}
            >
              <Icon size={20} />
              <span className="intabs-tiles__label">{name}</span>
              <button
                className={`intabs-tiles__pin ${isPinned ? 'intabs-tiles__pin--active' : ''}`}
                onClick={(e) => { e.stopPropagation(); onTogglePin?.(id); }}
                title={pinTitle(isPinned)}
              >
                {isPinned ? <Icons.PinOff size={11} /> : <Icons.Pin size={11} />}
              </button>
            </div>
          );
        })}
      </div>

      {open && (
        <div className="intabs-overlay">
          <div className="intabs-overlay__header">
            <span className="intabs-overlay__title">{open.name}</span>
            <div className="intabs-overlay__actions">
              <button
                className={`intabs-overlay__action ${openPinned ? 'intabs-overlay__action--active' : ''}`}
                onClick={() => onTogglePin?.(open.id)}
                title={pinTitle(openPinned)}
              >
                {openPinned ? <Icons.PinOff size={13} /> : <Icons.Pin size={13} />}
              </button>
              <button
                className="intabs-overlay__action"
                onClick={() => setOpenId(null)}
                aria-label="Close widget"
              >
                <Icons.X size={14} />
              </button>
            </div>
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
export function getInTabsContent(widgets, options = {}) {
  if (!widgets || widgets.length === 0) return null;
  return <InTabsWidgets widgets={widgets} {...options} />;
}

// WidgetRuntime uses this in 'intabs' mode.
// It returns null itself — the content is provided to TabCard via the extraContent prop in App.jsx.
export default function InTabsMode() {
  return null;
}
