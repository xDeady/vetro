import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Minus, Plus } from 'lucide-react';
import useWidgetStorage from '../../widget-platform/useWidgetStorage';
import { useLocale } from '../../i18n/LocaleContext';
import './PomodoroWidget.css';

const todayKey = () => new Date().toISOString().slice(0, 10);

const fmt = (sec) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const notify = (title, body) => {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  } catch { /* notifications unavailable */ }
};

export default function PomodoroWidget() {
  const { t } = useLocale();
  const [state, update] = useWidgetStorage('widget_pomodoro', {
    workMin: 25,
    breakMin: 5,
    sessions: 0,
    sessionsDate: '',
  });

  const workMin = state.workMin || 25;
  const breakMin = state.breakMin || 5;

  const [phase, setPhase] = useState('work'); // 'work' | 'break'
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused'
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const secondsRef = useRef(secondsLeft);

  const total = (phase === 'work' ? workMin : breakMin) * 60;
  // Idle timer always mirrors the configured duration (also covers async settings load)
  const shown = status === 'idle' ? total : secondsLeft;

  const setSeconds = (v) => {
    secondsRef.current = v;
    setSecondsLeft(v);
  };

  useEffect(() => {
    if (status !== 'running') return undefined;
    const id = setInterval(() => {
      if (secondsRef.current > 1) {
        setSeconds(secondsRef.current - 1);
        return;
      }
      // Phase finished — pause and switch
      if (phase === 'work') {
        update(s => ({
          sessions: (s.sessionsDate === todayKey() ? (s.sessions || 0) : 0) + 1,
          sessionsDate: todayKey(),
        }));
        notify(t('widgets.pomodoro.name'), t('widgets.pomodoro.workDone'));
        setPhase('break');
      } else {
        notify(t('widgets.pomodoro.name'), t('widgets.pomodoro.breakDone'));
        setPhase('work');
      }
      setStatus('idle');
    }, 1000);
    return () => clearInterval(id);
  }, [status, phase, update, t]);

  const start = () => {
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission();
      }
    } catch { /* ignore */ }
    if (status === 'idle') setSeconds(total);
    setStatus('running');
  };

  const reset = () => {
    setStatus('idle');
    setSeconds(total);
  };

  const adjust = (field, delta, min, max) => {
    const fallback = field === 'workMin' ? 25 : 5;
    const next = Math.min(max, Math.max(min, (state[field] ?? fallback) + delta));
    update({ [field]: next });
    const affectsPhase =
      (field === 'workMin' && phase === 'work') || (field === 'breakMin' && phase === 'break');
    if (status === 'paused' && affectsPhase) setSeconds(next * 60);
  };

  const progress = total > 0 ? ((total - shown) / total) * 100 : 0;
  const sessionsToday = state.sessionsDate === todayKey() ? (state.sessions || 0) : 0;

  return (
    <div className="wg">
      <div className="pomodoro__display">
        <span className={`pomodoro__phase pomodoro__phase--${phase}`}>
          {phase === 'work' ? t('widgets.pomodoro.work') : t('widgets.pomodoro.break')}
        </span>
        <span className="pomodoro__time">{fmt(shown)}</span>
      </div>

      <div className="wg-progress">
        <div
          className="wg-progress__fill"
          style={{
            width: `${progress}%`,
            background: phase === 'work' ? 'var(--flavour-3)' : 'var(--flavour-5)',
          }}
        />
      </div>

      <div className="wg-row" style={{ justifyContent: 'center' }}>
        {status === 'running' ? (
          <button className="wg-btn" onClick={() => setStatus('paused')}>
            <Pause size={14} /> {t('widgets.pomodoro.pause')}
          </button>
        ) : (
          <button className="wg-btn wg-btn--accent" onClick={start}>
            <Play size={14} /> {t('widgets.pomodoro.start')}
          </button>
        )}
        <button className="wg-btn wg-btn--icon" onClick={reset} title={t('widgets.pomodoro.reset')}>
          <RotateCcw size={14} />
        </button>
      </div>

      {status === 'idle' && (
        <div className="pomodoro__settings">
          <div className="wg-row">
            <span className="wg-meta">{t('widgets.pomodoro.workMin')}</span>
            <button className="wg-icon-btn" onClick={() => adjust('workMin', -5, 5, 120)}><Minus size={12} /></button>
            <span>{workMin}</span>
            <button className="wg-icon-btn" onClick={() => adjust('workMin', 5, 5, 120)}><Plus size={12} /></button>
          </div>
          <div className="wg-row">
            <span className="wg-meta">{t('widgets.pomodoro.breakMin')}</span>
            <button className="wg-icon-btn" onClick={() => adjust('breakMin', -1, 1, 60)}><Minus size={12} /></button>
            <span>{breakMin}</span>
            <button className="wg-icon-btn" onClick={() => adjust('breakMin', 1, 1, 60)}><Plus size={12} /></button>
          </div>
        </div>
      )}

      <div className="wg-meta" style={{ textAlign: 'center' }}>
        {t('widgets.pomodoro.sessionsToday', { n: sessionsToday })}
      </div>
    </div>
  );
}
