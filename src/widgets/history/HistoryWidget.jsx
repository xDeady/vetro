import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { getBrowserApi, requestPermission } from '../../utils/browserApi';
import { useLocale } from '../../i18n/LocaleContext';

export default function HistoryWidget() {
  const { t, language } = useLocale();
  const api = getBrowserApi();
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState('');

  const search = useCallback(async (text) => {
    if (!api?.history) return;
    try {
      const results = await api.history.search({ text, startTime: 0, maxResults: 30 });
      setItems(results || []);
    } catch {
      setItems(null);
    }
  }, [api]);

  useEffect(() => {
    const id = setTimeout(() => search(query.trim()), query ? 250 : 0);
    return () => clearTimeout(id);
  }, [query, search]);

  const enable = async () => {
    if (await requestPermission('history')) search('');
  };

  if (!api?.history) {
    return <div className="wg-empty">{t('widgets.common.extensionOnly')}</div>;
  }

  if (items === null) {
    return (
      <div className="wg">
        <div className="wg-empty">{t('widgets.history.noAccess')}</div>
        <button className="wg-btn wg-btn--accent" onClick={enable}>
          {t('widgets.common.grantAccess')}
        </button>
      </div>
    );
  }

  const fmtTime = (ts) => {
    try {
      return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
    } catch { return ''; }
  };

  return (
    <div className="wg">
      <div className="wg-row">
        <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          className="wg-input"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('widgets.history.search')}
        />
      </div>

      {items.length === 0 ? (
        <div className="wg-empty">{t('widgets.history.empty')}</div>
      ) : (
        <div className="wg-scroll">
          <div className="wg" style={{ gap: 4 }}>
            {items.map(item => (
              <a
                key={item.id}
                href={item.url}
                className="wg-item"
                style={{ textDecoration: 'none', color: 'inherit' }}
                title={item.url}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="wg-item__text">{item.title || item.url}</div>
                  <div className="wg-meta">{fmtTime(item.lastVisitTime)}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
