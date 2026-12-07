import TopSitesWidget from './TopSitesWidget';

export default {
  id: 'topsites',
  name: 'Top Sites',
  icon: 'Globe',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 2, h: 1 },
  Component: TopSitesWidget,
  storageKey: 'widget_topsites',
  defaultState: {},
};
