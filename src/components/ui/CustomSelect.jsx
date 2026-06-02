import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import './CustomSelect.css';

const CustomSelect = ({ value, onChange, options, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState({});
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  const selectedLabel = options.find(o => o.value === value)?.label ?? value;

  const open = () => {
    if (disabled || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const panelHeight = Math.min(options.length * 36 + 8, 260);
    const spaceBelow = window.innerHeight - rect.bottom;
    setPanelStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      zIndex: 99999,
      ...(spaceBelow >= panelHeight
        ? { top: rect.bottom + 2 }
        : { bottom: window.innerHeight - rect.top + 2 }),
    });
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);
  const toggle = () => (isOpen ? close() : open());

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (!triggerRef.current?.contains(e.target) && !panelRef.current?.contains(e.target)) {
        close();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  return (
    <div className={`custom-select ${disabled ? 'disabled' : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`custom-select__trigger ${isOpen ? 'open' : ''}`}
        onClick={toggle}
        disabled={disabled}
      >
        <span className="custom-select__value">{selectedLabel}</span>
        <ChevronDown size={13} className={`custom-select__chevron ${isOpen ? 'rotated' : ''}`} />
      </button>

      {isOpen && createPortal(
        <div ref={panelRef} className="custom-select__panel" style={panelStyle}>
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              className={`custom-select__option ${opt.value === value ? 'selected' : ''}`}
              onClick={() => { onChange(opt.value); close(); }}
            >
              {opt.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
};

export default CustomSelect;
