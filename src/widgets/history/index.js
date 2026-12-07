import HistoryWidget from './HistoryWidget';

export default {
  id: 'history',
  name: 'History',
  icon: 'History',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: HistoryWidget,
  storageKey: 'widget_history',
  defaultState: {},
};
