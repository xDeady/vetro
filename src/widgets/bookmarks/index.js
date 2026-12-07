import BookmarksWidget from './BookmarksWidget';

export default {
  id: 'bookmarks',
  name: 'Bookmarks',
  icon: 'Bookmark',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: BookmarksWidget,
  storageKey: 'widget_bookmarks',
  defaultState: {},
};
