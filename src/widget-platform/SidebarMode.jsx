import React, { useState } from 'react';
import './SidebarMode.css';

export default function SidebarMode({ widgets }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className="sidebar-mode__toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Widgets"
      >
        ⊞ Widgets
      </button>

      {isOpen && (
        <div className="sidebar-mode__panel">
          <div className="sidebar-mode__panel-title">Widgets</div>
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
