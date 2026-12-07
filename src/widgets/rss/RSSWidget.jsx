import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, RefreshCw } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { extensionStorage } from '../../utils/extensionStorage';
import { getBrowserApi } from '../../utils/browserApi';
import { useLocale } from '../../i18n/LocaleContext';
import './RSSWidget.css';

const CACHE_KEY = 'rss_cache';
const CACHE_TTL = 30 * 60 * 1000;
const MAX_ITEMS_PER_FEED = 8;

// Host access is an optional permission — request the feed's origin at runtime
// (must be called synchronously from the click handler to keep the user gesture).
const requestOriginPermission = (url) => {
  const api = getBrowserApi();
  if (!api?.permissions?.request) return;
  try {
    const origin = `${new URL(url).origin}/*`;
    api.permissions.request({ origins: [origin] }).catch(() => {});
  } catch { /* invalid URL — feed will just fail to load */ }
};

export function parseFeed(xmlText, feedUrl) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('parse');
  const nodes = doc.querySelectorAll('item, entry');
  return [...nodes].slice(0, MAX_ITEMS_PER_FEED).map(node => {
    const linkNode = node.querySelector('link');
    return {
      title: node.querySelector('title')?.textContent?.trim() || '—',
      link: (linkNode?.textContent || linkNode?.getAttribute('href') || '').trim(),
      date: node.querySelector('pubDate, updated, published')?.textContent || null,
      feed: feedUrl,
    };
  });
}

export default function RSSWidget() {
  const { t, language } = useLocale();
  const [state, update] = useWidgetStorage('widget_rss', { feeds: [] });
  const [cache, setCache] = useState({});
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');

  const feeds = state.feeds || [];

  useEffect(() => {
    extensionStorage.getLocal([CACHE_KEY]).then(res => {
      if (res[CACHE_KEY]) setCache(res[CACHE_KEY]);
    });
  }, []);

  const fetchFeed = useCallback(async (url) => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = parseFeed(await res.text(), url);
      return { items, fetchedAt: Date.now(), error: null };
    } catch {
      return { items: [], fetchedAt: Date.now(), error: true };
    }
  }, []);

  const refresh = useCallback(async (urls) => {
    if (!urls.length) return;
    setLoading(true);
    const entries = await Promise.all(urls.map(async url => [url, await fetchFeed(url)]));
    setCache(prev => {
      const next = { ...prev, ...Object.fromEntries(entries) };
      extensionStorage.setLocal({ [CACHE_KEY]: next });
      return next;
    });
    setLoading(false);
  }, [fetchFeed]);

  // Refresh stale feeds once the feed list is loaded
  useEffect(() => {
    const stale = feeds.filter(url => {
      const entry = cache[url];
      return !entry || Date.now() - entry.fetchedAt > CACHE_TTL;
    });
    if (stale.length > 0) refresh(stale);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feeds.length]);

  const addFeed = () => {
    const url = draft.trim();
    if (!url || feeds.includes(url)) return;
    requestOriginPermission(url);
    update(prev => ({ feeds: [...(prev.feeds || []), url] }));
    setDraft('');
    refresh([url]);
  };

  const removeFeed = (url) => {
    update(prev => ({ feeds: (prev.feeds || []).filter(f => f !== url) }));
  };

  const feedHost = (url) => {
    try { return new URL(url).hostname; } catch { return url; }
  };

  const fmtDate = (d) => {
    if (!d) return '';
    try {
      return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(new Date(d));
    } catch { return ''; }
  };

  const items = feeds
    .flatMap(url => cache[url]?.items || [])
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 30);

  return (
    <div className="wg">
      <div className="wg-row">
        <input
          className="wg-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addFeed()}
          placeholder={t('widgets.rss.addPlaceholder')}
        />
        <button className="wg-btn wg-btn--icon" onClick={addFeed} title={t('widgets.rss.add')}>
          <Plus size={15} />
        </button>
        <button
          className="wg-btn wg-btn--icon"
          onClick={() => refresh(feeds)}
          disabled={loading}
          title={t('widgets.rss.refresh')}
        >
          <RefreshCw size={14} className={loading ? 'rss__spin' : undefined} />
        </button>
      </div>

      {feeds.length === 0 ? (
        <div className="wg-empty">{t('widgets.rss.empty')}</div>
      ) : (
        <>
          <div className="rss__feeds">
            {feeds.map(url => (
              <span key={url} className="rss__chip" title={url}>
                {feedHost(url)}
                {cache[url]?.error && <span className="rss__chip-error">!</span>}
                <button className="wg-icon-btn wg-icon-btn--danger" onClick={() => removeFeed(url)}>
                  <Trash2 size={10} />
                </button>
              </span>
            ))}
          </div>

          {items.length === 0 ? (
            <div className="wg-empty">{loading ? '…' : t('widgets.rss.noItems')}</div>
          ) : (
            <div className="wg-scroll">
              <div className="wg" style={{ gap: 4 }}>
                {items.map((item, i) => (
                  <a
                    key={`${item.link}-${i}`}
                    href={item.link || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wg-item"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="wg-item__text">{item.title}</div>
                      <div className="wg-meta">{feedHost(item.feed)} · {fmtDate(item.date)}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
