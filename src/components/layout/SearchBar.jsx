import React, { useState, useMemo, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import clsx from 'clsx';
import { useLocale } from '../../i18n/LocaleContext';
import './SearchBar.css';

const SearchBar = ({ config }) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const inputRef = useRef(null);
  const formRef = useRef(null);

  const { t } = useLocale();
  const engines = config.search.engines;
  const defaultEngine = config.search.defaultEngine;

  const parseQuery = (input) => {
    const match = input.match(/^!([a-z])\s+(.+)/i);
    if (match) {
      const [, engineKey, searchQuery] = match;
      return {
        engine: engines[engineKey.toLowerCase()] ? engineKey.toLowerCase() : null,
        query: searchQuery,
      };
    }
    return { engine: null, query: input };
  };

  const getActiveEngine = () => {
    const match = query.match(/^!([a-z])/i);
    if (match) {
      const key = match[1].toLowerCase();
      if (engines[key]) return { key, name: engines[key][1] };
    }
    return { key: defaultEngine, name: engines[defaultEngine]?.[1] || 'Search' };
  };

  const suggestions = useMemo(() => {
    if (!query.startsWith('!')) return [];
    const parts = query.split(' ');
    if (parts.length !== 1) return [];
    const cmd = parts[0].slice(1).toLowerCase();
    return Object.entries(engines)
      .filter(([key]) => key.startsWith(cmd))
      .map(([key, [, name]]) => ({ key, name, description: t('search.searchIn', { name }) }));
  }, [query, engines, t]);

  const showDropdown = suggestions.length > 0 && isFocused;

  // Compute portal position whenever dropdown becomes visible.
  // useLayoutEffect fires before paint so there's no jump.
  useLayoutEffect(() => {
    if (!showDropdown || !formRef.current) return;
    const rect = formRef.current.getBoundingClientRect();
    setDropdownStyle({
      position: 'fixed',
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
    });
  }, [showDropdown]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const { engine, query: searchQuery } = parseQuery(query);
    const searchUrl = engine
      ? engines[engine][0] + encodeURIComponent(searchQuery)
      : engines[defaultEngine][0] + encodeURIComponent(query);

    window.open(searchUrl, '_blank', 'noopener,noreferrer');
    setQuery('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setQuery('');
      inputRef.current?.blur();
    }
  };

  const clearSearch = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const activeEngine = getActiveEngine();

  return (
    <div className={clsx('search-container', { 'search-container--focused': isFocused })}>
      <form ref={formRef} onSubmit={handleSearch} className="search-form">
        <Search className="search-icon" size={20} />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={t('search.placeholder')}
          className="search-input"
        />

        <span className="search-engine-badge">{activeEngine.name}</span>

        {query && (
          <button type="button" onClick={clearSearch} className="search-clear" aria-label="Clear">
            <X size={18} />
          </button>
        )}
      </form>

      {showDropdown && createPortal(
        <div className="search-suggestions" style={dropdownStyle}>
          {suggestions.map(({ key, description }) => (
            <div
              key={key}
              className="search-suggestion"
              onMouseDown={(e) => {
                // prevent onBlur firing before click
                e.preventDefault();
                setQuery(`!${key} `);
                inputRef.current?.focus();
              }}
            >
              <span className="suggestion-command">!{key}</span>
              <span className="suggestion-description">{description}</span>
            </div>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
};

export default SearchBar;
