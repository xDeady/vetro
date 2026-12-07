import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import './SidebarMode.css';

export default function SidebarMode({ widgets }) {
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
          {widgets.map(({ id, name, Component }) => (
            <div key={id} className="sidebar-mode__widget">
              <div className="tab-card__category-title" style={{ marginBottom: 10 }}>
                {name}
              </div>
              <Component />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
