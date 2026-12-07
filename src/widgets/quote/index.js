import QuoteWidget from './QuoteWidget';

export default {
  id: 'quote',
  name: 'Quote of the Day',
  icon: 'Quote',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 1 },
  Component: QuoteWidget,
  storageKey: 'widget_quote',
  defaultState: { category: 'all' },
};
