import CountdownWidget from './CountdownWidget';

export default {
  id: 'countdown',
  name: 'Countdown',
  icon: 'Hourglass',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: CountdownWidget,
  storageKey: 'widget_countdown',
  defaultState: { events: [] },
};
