import NotesWidget from './NotesWidget';

export default {
  id: 'notes',
  name: 'Sticky Notes',
  icon: 'StickyNote',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 2, h: 2 },
  Component: NotesWidget,
  storageKey: 'widget_notes',
  defaultState: { notes: [] },
};
