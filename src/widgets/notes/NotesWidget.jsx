import React, { useState } from 'react';
import { Plus, Trash2, Palette } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';
import { renderMarkdown } from './markdown';
import './NotesWidget.css';

const NOTE_COLORS = [
  'var(--flavour-1)',
  'var(--flavour-2)',
  'var(--flavour-3)',
  'var(--flavour-4)',
  'var(--flavour-5)',
  'var(--flavour-6)',
];

export default function NotesWidget() {
  const { t } = useLocale();
  const [state, update] = useWidgetStorage('widget_notes', { notes: [] });
  const [editingId, setEditingId] = useState(null);

  const notes = state.notes || [];

  const addNote = () => {
    const id = Date.now();
    update(prev => ({
      notes: [...(prev.notes || []), { id, text: '', color: NOTE_COLORS[0] }],
    }));
    setEditingId(id);
  };

  const updateNote = (id, text) => {
    update(prev => ({
      notes: (prev.notes || []).map(n => (n.id === id ? { ...n, text } : n)),
    }));
  };

  const cycleColor = (id) => {
    update(prev => ({
      notes: (prev.notes || []).map(n => {
        if (n.id !== id) return n;
        const idx = NOTE_COLORS.indexOf(n.color);
        return { ...n, color: NOTE_COLORS[(idx + 1) % NOTE_COLORS.length] };
      }),
    }));
  };

  const removeNote = (id) => {
    update(prev => ({ notes: (prev.notes || []).filter(n => n.id !== id) }));
    if (editingId === id) setEditingId(null);
  };

  return (
    <div className="wg">
      <div className="wg-row" style={{ justifyContent: 'flex-end' }}>
        <button className="wg-btn" onClick={addNote}>
          <Plus size={13} /> {t('widgets.notes.add')}
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="wg-empty">{t('widgets.notes.empty')}</div>
      ) : (
        <div className="notes-widget__grid">
          {notes.map(note => (
            <div
              key={note.id}
              className="notes-widget__note"
              style={{ borderLeftColor: note.color }}
            >
              <div className="notes-widget__note-bar">
                <button className="wg-icon-btn" onClick={() => cycleColor(note.id)} title={t('widgets.notes.color')}>
                  <Palette size={12} style={{ color: note.color }} />
                </button>
                <button className="wg-icon-btn wg-icon-btn--danger" onClick={() => removeNote(note.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
              {editingId === note.id ? (
                <textarea
                  className="notes-widget__textarea"
                  value={note.text}
                  autoFocus
                  placeholder={t('widgets.notes.placeholder')}
                  onChange={e => updateNote(note.id, e.target.value)}
                  onBlur={() => setEditingId(null)}
                />
              ) : (
                <div
                  className="notes-widget__preview"
                  onClick={() => setEditingId(note.id)}
                >
                  {note.text.trim()
                    ? renderMarkdown(note.text)
                    : <span className="wg-meta">{t('widgets.notes.placeholder')}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
