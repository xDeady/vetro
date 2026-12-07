import React from 'react';
import * as Icons from 'lucide-react';
import { getAllWidgets } from '../../widget-platform/WidgetRegistry';

export default function WidgetPicker({ enabled, onChange }) {
  const widgets = getAllWidgets();

  const toggle = (id) => {
    onChange(
      enabled.includes(id)
        ? enabled.filter(w => w !== id)
        : [...enabled, id]
    );
  };

  return (
    <div className="widget-picker">
      {widgets.map(w => {
        const Icon = Icons[w.icon] || Icons.Puzzle;
        const active = enabled.includes(w.id);
        return (
          <button
            key={w.id}
            type="button"
            className={`widget-picker__card ${active ? 'widget-picker__card--active' : ''}`}
            onClick={() => toggle(w.id)}
          >
            <Icon size={18} />
            <span>{w.name}</span>
          </button>
        );
      })}
    </div>
  );
}
