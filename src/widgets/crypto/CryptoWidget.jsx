import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';
import './CryptoWidget.css';

const REFRESH_MS = 5 * 60 * 1000;

export default function CryptoWidget() {
  const { t } = useLocale();
  const [state, update] = useWidgetStorage('widget_crypto', { coins: ['bitcoin', 'ethereum'] });
  const [prices, setPrices] = useState(null);
  const [error, setError] = useState(false);
  const [draft, setDraft] = useState('');

  const coins = state.coins || [];

  const load = useCallback(async (ids) => {
    if (!ids.length) { setPrices({}); return; }
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids.join(','))}` +
        '&vs_currencies=usd&include_24hr_change=true'
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPrices(await res.json());
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load(coins);
    const id = setInterval(() => load(coins), REFRESH_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coins.join(','), load]);

  const addCoin = () => {
    const id = draft.trim().toLowerCase();
    if (!id || coins.includes(id)) return;
    update(prev => ({ coins: [...(prev.coins || []), id] }));
    setDraft('');
  };

  const removeCoin = (id) => {
    update(prev => ({ coins: (prev.coins || []).filter(c => c !== id) }));
  };

  const fmtPrice = (p) =>
    p >= 1
      ? p.toLocaleString('en-US', { maximumFractionDigits: 2 })
      : p.toPrecision(4);

  return (
    <div className="wg">
      <div className="wg-row">
        <input
          className="wg-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addCoin()}
          placeholder={t('widgets.crypto.addPlaceholder')}
        />
        <button className="wg-btn wg-btn--icon" onClick={addCoin} title={t('widgets.crypto.add')}>
          <Plus size={15} />
        </button>
        <button className="wg-btn wg-btn--icon" onClick={() => load(coins)} title={t('widgets.crypto.refresh')}>
          <RefreshCw size={14} />
        </button>
      </div>

      {error && <div className="wg-empty">{t('widgets.crypto.error')}</div>}

      {coins.length === 0 ? (
        <div className="wg-empty">{t('widgets.crypto.empty')}</div>
      ) : (
        <div className="wg" style={{ gap: 6 }}>
          {coins.map(id => {
            const data = prices?.[id];
            const change = data?.usd_24h_change;
            const up = (change ?? 0) >= 0;
            return (
              <div key={id} className="wg-item">
                <span className="crypto__name">{id}</span>
                <span className="wg-item__text" />
                {data ? (
                  <>
                    <span className="crypto__price">${fmtPrice(data.usd)}</span>
                    <span className="crypto__change" style={{ color: up ? 'var(--flavour-5)' : 'var(--flavour-3)' }}>
                      {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      {change != null ? `${Math.abs(change).toFixed(1)}%` : '—'}
                    </span>
                  </>
                ) : (
                  <span className="wg-meta">…</span>
                )}
                <button className="wg-icon-btn wg-icon-btn--danger" onClick={() => removeCoin(id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
