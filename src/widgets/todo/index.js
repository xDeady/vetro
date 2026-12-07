import TodoWidget from './TodoWidget';

export default {
  id: 'todo',
  name: 'Todo List',
  icon: 'CheckSquare',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: TodoWidget,
  storageKey: 'widget_todo',
  defaultState: { tasks: [] },
};
