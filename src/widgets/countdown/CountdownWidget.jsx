import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function describe(target) {
  const diff = new Date(target).getTime() - Date.now();
  if (Number.isNaN(diff)) return { key: 'invalid', n: 0, past: false };
  if (diff < 0) return { key: 'past', n: 0, past: true };
  const days = Math.floor(diff / MS_PER_DAY);
  if (days === 0) return { key: 'today', n: 0, past: false };
  return { key: 'days', n: days, past: false };
}

export default function CountdownWidget() {
  const { t, language } = useLocale();
  const [state, update] = useWidgetStorage('widget_countdown', { events: [] });
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  const events = [...(state.events || [])].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const addEvent = () => {
    if (!title.trim() || !date) return;
    update(prev => ({
      events: [...(prev.events || []), { id: Date.now(), title: title.trim(), date }],
    }));
    setTitle('');
    setDate('');
  };

  const removeEvent = (id) => {
    update(prev => ({ events: (prev.events || []).filter(e => e.id !== id) }));
  };

  const fmtDate = (d) => {
    try {
      return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));
    } catch { return d; }
  };

  return (
    <div className="wg">
      <div className="wg-row">
        <input
          className="wg-input"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={t('widgets.countdown.placeholder')}
        />
        <input
          className="wg-input"
          style={{ flex: '0 0 auto', width: 150 }}
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
        <button className="wg-btn wg-btn--icon" onClick={addEvent} title={t('widgets.countdown.add')}>
          <Plus size={15} />
        </button>
      </div>

      {events.length === 0 ? (
        <div className="wg-empty">{t('widgets.countdown.empty')}</div>
      ) : (
        <div className="wg-scroll">
          <div className="wg" style={{ gap: 6 }}>
            {events.map(ev => {
              const d = describe(ev.date);
              return (
                <div key={ev.id} className="wg-item" style={d.past ? { opacity: 0.5 } : undefined}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="wg-item__text">{ev.title}</div>
                    <div className="wg-meta">{fmtDate(ev.date)}</div>
                  </div>
                  <span
                    style={{
                      fontWeight: 700,
                      color: d.past
                        ? 'var(--text-muted)'
                        : d.key === 'today'
                          ? 'var(--flavour-3)'
                          : 'var(--flavour-1)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {d.key === 'days' && t('widgets.countdown.days', { n: d.n })}
                    {d.key === 'today' && t('widgets.countdown.today')}
                    {d.key === 'past' && t('widgets.countdown.past')}
                    {d.key === 'invalid' && '—'}
                  </span>
                  <button className="wg-icon-btn wg-icon-btn--danger" onClick={() => removeEvent(ev.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
