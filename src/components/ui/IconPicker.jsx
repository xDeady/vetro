import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import * as Icons from 'lucide-react';
import { useLocale } from '../../i18n/LocaleContext';
import './IconPicker.css';

const ALL_ICONS = Object.keys(Icons).filter(
  n => /^[A-Z]/.test(n) && !n.endsWith('Icon')
);

const MAX_DISPLAY = 88;

const IconPicker = ({ value, onChange }) => {
  const { t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [panelStyle, setPanelStyle] = useState({});
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  const CurrentIcon = Icons[value] || Icons.Link;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return ALL_ICONS.slice(0, MAX_DISPLAY);
    return ALL_ICONS.filter(n => n.toLowerCase().includes(q)).slice(0, MAX_DISPLAY);
  }, [search]);

  const open = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const panelHeight = 300;

    setPanelStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      zIndex: 99999,
      ...(spaceBelow >= panelHeight
        ? { top: rect.bottom + 4 }
        : { bottom: window.innerHeight - rect.top + 4 }),
    });
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setSearch('');
  };

  const toggle = () => (isOpen ? close() : open());

  // Focus search when opened
  useEffect(() => {
    if (isOpen) setTimeout(() => searchRef.current?.focus(), 30);
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      const inTrigger = triggerRef.current?.contains(e.target);
      const inPanel = panelRef.current?.contains(e.target);
      if (!inTrigger && !inPanel) close();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const select = (name) => {
    onChange(name);
    close();
  };

  const panel = (
    <div ref={panelRef} className="icon-picker__panel" style={panelStyle}>
      <div className="icon-picker__search-wrap">
        <Icons.Search size={13} className="icon-picker__search-icon" />
        <input
          ref={searchRef}
          type="text"
          className="icon-picker__search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t('iconPicker.search')}
        />
        {search && (
          <button className="icon-picker__clear" type="button" onClick={() => setSearch('')}>
            <Icons.X size={12} />
          </button>
        )}
      </div>

      <div className="icon-picker__grid">
        {filtered.map(name => {
          const Icon = Icons[name];
          return (
            <button
              key={name}
              type="button"
              className={`icon-picker__item ${name === value ? 'selected' : ''}`}
              onClick={() => select(name)}
              title={name}
            >
              <Icon size={18} />
              <span className="icon-picker__item-name">{name}</span>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <p className="icon-picker__empty">{t('iconPicker.noResults')}</p>
        )}
      </div>

      {filtered.length === MAX_DISPLAY && (
        <p className="icon-picker__hint">{t('iconPicker.showing', { count: MAX_DISPLAY })}</p>
      )}
    </div>
  );

  return (
    <div className="icon-picker">
      <button
        ref={triggerRef}
        type="button"
        className={`icon-picker__trigger ${isOpen ? 'open' : ''}`}
        onClick={toggle}
      >
        <CurrentIcon size={16} />
        <span className="icon-picker__current-name">{value || 'Link'}</span>
        <Icons.ChevronDown size={13} className={`icon-picker__chevron ${isOpen ? 'rotated' : ''}`} />
      </button>

      {isOpen && createPortal(panel, document.body)}
    </div>
  );
};

export default IconPicker;
