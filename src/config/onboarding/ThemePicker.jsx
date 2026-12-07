import React from 'react';
import { THEME_PRESETS } from '../themes/presets';

export default function ThemePicker({ value, onChange }) {
  return (
    <div className="theme-picker">
      {Object.entries(THEME_PRESETS).map(([id, preset]) => (
        <button
          key={id}
          type="button"
          className={`theme-picker__card ${value === id ? 'theme-picker__card--active' : ''}`}
          onClick={() => onChange(id)}
        >
          <span className="theme-picker__dots">
            {preset.flavors.slice(0, 4).map(color => (
              <span key={color} className="theme-picker__dot" style={{ backgroundColor: color }} />
            ))}
          </span>
          <span className="theme-picker__name">{preset.name}</span>
        </button>
      ))}
    </div>
  );
}
