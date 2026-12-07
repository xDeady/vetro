import CalendarWidget from './CalendarWidget';

export default {
  id: 'calendar',
  name: 'Calendar',
  icon: 'Calendar',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: CalendarWidget,
  storageKey: 'widget_calendar',
  defaultState: { events: [] },
};
