import React from 'react';
import './DashboardMode.css';

export default function DashboardMode({ widgets }) {
  if (widgets.length === 0) {
    return (
      <div className="dashboard-mode">
        <div className="dashboard-mode__empty">No widgets enabled — add some in Settings.</div>
      </div>
    );
  }

  return (
    <div className="dashboard-mode">
      {widgets.map(({ id, name, Component }) => (
        <div key={id} className="dashboard-mode__widget">
          <div className="dashboard-mode__widget-title">{name}</div>
          <Component />
        </div>
      ))}
    </div>
  );
}
