import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TabAsWidgetMode from '../TabAsWidgetMode';

const TodoWidget = () => <div data-testid="todo-widget">Todo</div>;
const mockWidgets = [
  { id: 'todo', name: 'Todo', Component: TodoWidget, storageKey: 'widget_todo', defaultState: {} },
];

describe('TabAsWidgetMode', () => {
  it('returns null when active tab has no widgetId', () => {
    const result = TabAsWidgetMode.getWidgetContent({ id: 'social' }, mockWidgets);
    expect(result).toBeNull();
  });

  it('returns widget component when active tab has widgetId', () => {
    const content = TabAsWidgetMode.getWidgetContent({ id: 'focus', widgetId: 'todo' }, mockWidgets);
    render(<div>{content}</div>);
    expect(screen.getByTestId('todo-widget')).toBeInTheDocument();
  });

  it('returns null if widgetId does not match any registered widget', () => {
    const result = TabAsWidgetMode.getWidgetContent({ id: 'x', widgetId: 'unknown' }, mockWidgets);
    expect(result).toBeNull();
  });
});
