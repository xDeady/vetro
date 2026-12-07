import React from 'react';
import { PinOff } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import './PinnedPanel.css';

// Widgets pinned to the main panel — always visible below the tab carousel.
export default function PinnedPanel({ widgets, onUnpin }) {
  const { t } = useLocale();

  return (
    <div className="pinned-panel">
      {widgets.map(({ id, name, Component }) => (
        <div key={id} className="pinned-panel__card">
          <div className="pinned-panel__header">
            <span className="pinned-panel__title">{name}</span>
            <button
              className="pinned-panel__unpin"
              onClick={() => onUnpin?.(id)}
              title={t('widgets.common.unpin')}
            >
              <PinOff size={13} />
            </button>
          </div>
          <div className="pinned-panel__body">
            <Component />
          </div>
        </div>
      ))}
    </div>
  );
}
