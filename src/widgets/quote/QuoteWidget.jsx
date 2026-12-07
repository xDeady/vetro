import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';
import CustomSelect from '../../components/ui/CustomSelect';
import quotes from './quotes';
import './QuoteWidget.css';

const dayOfYear = () => {
  const now = new Date();
  return Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
};

export default function QuoteWidget() {
  const { t, language } = useLocale();
  const [state, update] = useWidgetStorage('widget_quote', { category: 'all' });
  const [offset, setOffset] = useState(0);

  // Quotes carry per-language strings; fall back to English
  const pick = (v) => (v && typeof v === 'object' ? (v[language] ?? v.en) : v);

  const category = state.category || 'all';
  const pool = category === 'all' ? quotes : quotes.filter(q => q.category === category);

  // Deterministic quote of the day; shuffle button walks the pool
  const quote = pool.length > 0 ? pool[(dayOfYear() + offset) % pool.length] : null;

  return (
    <div className="wg">
      <div className="wg-row" style={{ justifyContent: 'space-between' }}>
        <CustomSelect
          value={category}
          onChange={v => { update({ category: v }); setOffset(0); }}
          options={[
            { value: 'all',        label: t('widgets.quote.categories.all') },
            { value: 'motivation', label: t('widgets.quote.categories.motivation') },
            { value: 'philosophy', label: t('widgets.quote.categories.philosophy') },
            { value: 'tech',       label: t('widgets.quote.categories.tech') },
          ]}
        />
        <button
          className="wg-btn wg-btn--icon"
          onClick={() => setOffset(o => o + 1)}
          title={t('widgets.quote.next')}
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {quote && (
        <blockquote className="quote__block">
          <p className="quote__text">“{pick(quote.text)}”</p>
          <footer className="quote__author">— {pick(quote.author)}</footer>
        </blockquote>
      )}
    </div>
  );
}
