import PomodoroWidget from './PomodoroWidget';

export default {
  id: 'pomodoro',
  name: 'Pomodoro',
  icon: 'Timer',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: PomodoroWidget,
  storageKey: 'widget_pomodoro',
  defaultState: { workMin: 25, breakMin: 5, sessions: 0, sessionsDate: '' },
};
