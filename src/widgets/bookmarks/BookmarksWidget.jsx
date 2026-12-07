import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { getBrowserApi, requestPermission } from '../../utils/browserApi';
import { useLocale } from '../../i18n/LocaleContext';

function flatten(nodes, path = '', out = []) {
  for (const node of nodes || []) {
    if (node.url) {
      out.push({ id: node.id, title: node.title || node.url, url: node.url, path });
    } else if (node.children) {
      flatten(node.children, node.title ? `${path}${node.title} / ` : path, out);
    }
  }
  return out;
}

export default function BookmarksWidget() {
  const { t } = useLocale();
  const api = getBrowserApi();
  const [items, setItems] = useState(null); // null = not loaded / no access
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    if (!api?.bookmarks) return;
    try {
      const tree = await api.bookmarks.getTree();
      setItems(flatten(tree));
    } catch {
      setItems(null);
    }
  }, [api]);

  useEffect(() => {
    const id = setTimeout(load, 0);
    return () => clearTimeout(id);
  }, [load]);

  const enable = async () => {
    if (await requestPermission('bookmarks')) load();
  };

  if (!api?.bookmarks) {
    return <div className="wg-empty">{t('widgets.common.extensionOnly')}</div>;
  }

  if (items === null) {
    return (
      <div className="wg">
        <div className="wg-empty">{t('widgets.bookmarks.noAccess')}</div>
        <button className="wg-btn wg-btn--accent" onClick={enable}>
          {t('widgets.common.grantAccess')}
        </button>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter(b => b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q))
    : items;
  const shown = filtered.slice(0, 50);

  return (
    <div className="wg">
      <div className="wg-row">
        <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          className="wg-input"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('widgets.bookmarks.search')}
        />
      </div>

      {shown.length === 0 ? (
        <div className="wg-empty">{t('widgets.bookmarks.empty')}</div>
      ) : (
        <div className="wg-scroll">
          <div className="wg" style={{ gap: 4 }}>
            {shown.map(b => (
              <a
                key={b.id}
                href={b.url}
                className="wg-item"
                style={{ textDecoration: 'none', color: 'inherit' }}
                title={b.url}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="wg-item__text">{b.title}</div>
                  {b.path && <div className="wg-meta wg-item__text">{b.path}</div>}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
