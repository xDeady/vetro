import React, { useState } from 'react';
import { X, Pin, PinOff } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import './SidebarMode.css';

export default function SidebarMode({ widgets, pinned = [], onTogglePin }) {
  const { t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className={`sidebar-mode__toggle${isOpen ? ' sidebar-mode__toggle--open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Widgets"
      >
        ⊞ {t('settings.nav.widgets')}
      </button>

      {isOpen && (
        <div className="sidebar-mode__panel">
          <div className="sidebar-mode__panel-header">
            <div className="sidebar-mode__panel-title">{t('settings.nav.widgets')}</div>
            <button
              className="sidebar-mode__close"
              onClick={() => setIsOpen(false)}
              aria-label="Close widgets"
            >
              <X size={14} />
            </button>
          </div>
          {widgets.map(({ id, name, Component }) => {
            const isPinned = pinned.includes(id);
            return (
              <div key={id} className="sidebar-mode__widget">
                <div className="sidebar-mode__widget-header">
                  <div className="tab-card__category-title">{name}</div>
                  <button
                    className={`sidebar-mode__pin${isPinned ? ' sidebar-mode__pin--active' : ''}`}
                    onClick={() => onTogglePin?.(id)}
                    title={isPinned ? t('widgets.common.unpin') : t('widgets.common.pin')}
                  >
                    {isPinned ? <PinOff size={12} /> : <Pin size={12} />}
                  </button>
                </div>
                <Component />
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
