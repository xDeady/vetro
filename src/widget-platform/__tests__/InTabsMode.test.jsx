import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InTabsMode, { getInTabsContent } from '../InTabsMode';

const mockWidgets = [
  {
    id: 'quote',
    name: 'Quote',
    icon: 'MessageSquare',
    Component: () => <div data-testid="quote-widget">Quote content</div>,
    storageKey: 'widget_quote',
    defaultState: {},
    supportedModes: ['intabs'],
  },
  {
    id: 'todo',
    name: 'Todo',
    icon: 'CheckSquare',
    Component: () => <div data-testid="todo-widget">Todo content</div>,
    storageKey: 'widget_todo',
    defaultState: {},
    supportedModes: ['intabs'],
  },
];

describe('InTabsMode', () => {
  it('renders nothing (returns null) — injection is via extraContent prop', () => {
    const { container } = render(
      <InTabsMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('getInTabsContent returns null for empty widget list', () => {
    expect(getInTabsContent([])).toBeNull();
    expect(getInTabsContent(null)).toBeNull();
  });

  it('renders a tile per widget, widgets collapsed by default', () => {
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    expect(screen.getByTitle('Quote')).toBeInTheDocument();
    expect(screen.getByTitle('Todo')).toBeInTheDocument();
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('clicking a tile expands the widget', () => {
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    fireEvent.click(screen.getByTitle('Quote'));
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
    // other widget stays collapsed
    expect(screen.queryByTestId('todo-widget')).not.toBeInTheDocument();
  });

  it('clicking another tile switches the expanded widget', () => {
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    fireEvent.click(screen.getByTitle('Quote'));
    fireEvent.click(screen.getByTitle('Todo'));
    expect(screen.getByTestId('todo-widget')).toBeInTheDocument();
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('close button collapses the expanded widget', () => {
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    fireEvent.click(screen.getByTitle('Quote'));
    fireEvent.click(screen.getByRole('button', { name: /close widget/i }));
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('clicking the active tile again collapses it', () => {
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    fireEvent.click(screen.getByTitle('Quote'));
    fireEvent.click(screen.getByTitle('Quote'));
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });
});
