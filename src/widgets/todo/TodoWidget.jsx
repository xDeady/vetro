import React, { useState } from 'react';
import { Plus, Trash2, Flag, Eraser } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';

const PRIORITIES = ['low', 'med', 'high'];
const PRIORITY_COLORS = { low: 'var(--flavour-5)', med: 'var(--flavour-2)', high: 'var(--flavour-3)' };

export default function TodoWidget() {
  const { t } = useLocale();
  const [state, update] = useWidgetStorage('widget_todo', { tasks: [] });
  const [draft, setDraft] = useState('');

  const tasks = state.tasks || [];

  const addTask = () => {
    const text = draft.trim();
    if (!text) return;
    update(prev => ({
      tasks: [...(prev.tasks || []), { id: Date.now(), text, done: false, priority: 'med' }],
    }));
    setDraft('');
  };

  const toggleTask = (id) => {
    update(prev => ({
      tasks: (prev.tasks || []).map(task =>
        task.id === id ? { ...task, done: !task.done } : task
      ),
    }));
  };

  const cyclePriority = (id) => {
    update(prev => ({
      tasks: (prev.tasks || []).map(task => {
        if (task.id !== id) return task;
        const next = PRIORITIES[(PRIORITIES.indexOf(task.priority) + 1) % PRIORITIES.length];
        return { ...task, priority: next };
      }),
    }));
  };

  const removeTask = (id) => {
    update(prev => ({ tasks: (prev.tasks || []).filter(task => task.id !== id) }));
  };

  const clearDone = () => {
    update(prev => ({ tasks: (prev.tasks || []).filter(task => !task.done) }));
  };

  const remaining = tasks.filter(task => !task.done).length;

  return (
    <div className="wg">
      <div className="wg-row">
        <input
          className="wg-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder={t('widgets.todo.placeholder')}
        />
        <button className="wg-btn wg-btn--icon" onClick={addTask} title={t('widgets.todo.add')}>
          <Plus size={15} />
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="wg-empty">{t('widgets.todo.empty')}</div>
      ) : (
        <div className="wg-scroll">
          <div className="wg" style={{ gap: 6 }}>
            {tasks.map(task => (
              <div key={task.id} className="wg-item">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task.id)}
                />
                <span
                  className="wg-item__text"
                  style={task.done ? { textDecoration: 'line-through', color: 'var(--text-muted)' } : undefined}
                >
                  {task.text}
                </span>
                <button
                  className="wg-icon-btn"
                  onClick={() => cyclePriority(task.id)}
                  title={t(`widgets.todo.priority.${task.priority}`)}
                >
                  <Flag size={13} style={{ color: PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.med }} />
                </button>
                <button className="wg-icon-btn wg-icon-btn--danger" onClick={() => removeTask(task.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tasks.length > 0 && (
        <div className="wg-row" style={{ justifyContent: 'space-between' }}>
          <span className="wg-meta">{t('widgets.todo.remaining', { n: remaining })}</span>
          <button className="wg-btn" onClick={clearDone}>
            <Eraser size={12} /> {t('widgets.todo.clearDone')}
          </button>
        </div>
      )}
    </div>
  );
}
