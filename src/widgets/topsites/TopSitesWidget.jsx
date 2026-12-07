import React, { useState, useEffect } from 'react';
import { getBrowserApi } from '../../utils/browserApi';
import { useLocale } from '../../i18n/LocaleContext';
import './TopSitesWidget.css';

const TILE_COLORS = [
  'var(--flavour-1)', 'var(--flavour-2)', 'var(--flavour-3)',
  'var(--flavour-4)', 'var(--flavour-5)', 'var(--flavour-6)',
];

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return url; }
};

export default function TopSitesWidget() {
  const { t } = useLocale();
  const api = getBrowserApi();
  const [sites, setSites] = useState(null);

  useEffect(() => {
    if (!api?.topSites) return;
    api.topSites.get()
      .then(list => setSites((list || []).slice(0, 12)))
      .catch(() => setSites([]));
  }, [api]);

  if (!api?.topSites) {
    return <div className="wg-empty">{t('widgets.common.extensionOnly')}</div>;
  }

  if (sites === null) return <div className="wg-empty">…</div>;
  if (sites.length === 0) return <div className="wg-empty">{t('widgets.topsites.empty')}</div>;

  return (
    <div className="topsites__grid">
      {sites.map((site, i) => {
        const host = hostOf(site.url);
        return (
          <a key={site.url} href={site.url} className="topsites__tile" title={site.title || host}>
            <span
              className="topsites__letter"
              style={{ color: TILE_COLORS[i % TILE_COLORS.length] }}
            >
              {(host[0] || '?').toUpperCase()}
            </span>
            <span className="topsites__label">{host}</span>
          </a>
        );
      })}
    </div>
  );
}
