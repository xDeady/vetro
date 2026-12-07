import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';
import './CalendarWidget.css';

const toKey = (y, m, d) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export default function CalendarWidget() {
  const { t, language } = useLocale();
  const [state, update] = useWidgetStorage('widget_calendar', { events: [] });

  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(toKey(now.getFullYear(), now.getMonth(), now.getDate()));
  const [draft, setDraft] = useState('');

  const events = state.events || [];
  const todayKey = toKey(now.getFullYear(), now.getMonth(), now.getDate());

  const shiftMonth = (delta) => {
    setView(v => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  // Monday-first weekday labels via Intl
  const weekdayFmt = new Intl.DateTimeFormat(language, { weekday: 'short' });
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    weekdayFmt.format(new Date(2024, 0, 1 + i)) // 2024-01-01 is a Monday
  );

  const monthLabel = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric' })
    .format(new Date(view.year, view.month, 1));

  const firstDow = (new Date(view.year, view.month, 1).getDay() + 6) % 7; // Monday=0
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const eventsOn = (key) => events.filter(e => e.date === key);
  const selectedEvents = eventsOn(selected);

  const addEvent = () => {
    const text = draft.trim();
    if (!text) return;
    update(prev => ({
      events: [...(prev.events || []), { id: Date.now(), date: selected, title: text }],
    }));
    setDraft('');
  };

  const removeEvent = (id) => {
    update(prev => ({ events: (prev.events || []).filter(e => e.id !== id) }));
  };

  return (
    <div className="wg">
      <div className="calendar__header">
        <button className="wg-icon-btn" aria-label="Previous month" onClick={() => shiftMonth(-1)}><ChevronLeft size={15} /></button>
        <span className="calendar__month">{monthLabel}</span>
        <button className="wg-icon-btn" aria-label="Next month" onClick={() => shiftMonth(1)}><ChevronRight size={15} /></button>
      </div>

      <div className="calendar__grid">
        {weekdays.map((wd, i) => (
          <div key={i} className="calendar__dow">{wd}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`pad-${i}`} />;
          const key = toKey(view.year, view.month, day);
          const cls = [
            'calendar__day',
            key === todayKey ? 'calendar__day--today' : '',
            key === selected ? 'calendar__day--selected' : '',
          ].filter(Boolean).join(' ');
          return (
            <button key={key} className={cls} onClick={() => setSelected(key)}>
              {day}
              {eventsOn(key).length > 0 && <span className="calendar__dot" />}
            </button>
          );
        })}
      </div>

      <div className="wg-row">
        <input
          className="wg-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addEvent()}
          placeholder={t('widgets.calendar.placeholder')}
        />
        <button className="wg-btn wg-btn--icon" onClick={addEvent} title={t('widgets.calendar.addEvent')}>
          <Plus size={15} />
        </button>
      </div>

      {selectedEvents.length === 0 ? (
        <div className="wg-empty">{t('widgets.calendar.empty')}</div>
      ) : (
        <div className="wg" style={{ gap: 6 }}>
          {selectedEvents.map(ev => (
            <div key={ev.id} className="wg-item">
              <span className="wg-item__text">{ev.title}</span>
              <button className="wg-icon-btn wg-icon-btn--danger" onClick={() => removeEvent(ev.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
