import RSSWidget from './RSSWidget';

export default {
  id: 'rss',
  name: 'RSS Feed',
  icon: 'Rss',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 2, h: 2 },
  Component: RSSWidget,
  storageKey: 'widget_rss',
  defaultState: { feeds: [] },
};
