import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocaleProvider } from '../../i18n/LocaleContext';
import InTabsMode, { getInTabsContent } from '../InTabsMode';

const renderContent = (content) =>
  render(<LocaleProvider config={null}><div>{content}</div></LocaleProvider>);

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
    renderContent(getInTabsContent(mockWidgets));
    expect(screen.getByTitle('Quote')).toBeInTheDocument();
    expect(screen.getByTitle('Todo')).toBeInTheDocument();
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('clicking a tile expands the widget', () => {
    renderContent(getInTabsContent(mockWidgets));
    fireEvent.click(screen.getByTitle('Quote'));
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
    // other widget stays collapsed
    expect(screen.queryByTestId('todo-widget')).not.toBeInTheDocument();
  });

  it('clicking another tile switches the expanded widget', () => {
    renderContent(getInTabsContent(mockWidgets));
    fireEvent.click(screen.getByTitle('Quote'));
    fireEvent.click(screen.getByTitle('Todo'));
    expect(screen.getByTestId('todo-widget')).toBeInTheDocument();
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('close button collapses the expanded widget', () => {
    renderContent(getInTabsContent(mockWidgets));
    fireEvent.click(screen.getByTitle('Quote'));
    fireEvent.click(screen.getByRole('button', { name: /close widget/i }));
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('clicking the active tile again collapses it', () => {
    renderContent(getInTabsContent(mockWidgets));
    fireEvent.click(screen.getByTitle('Quote'));
    fireEvent.click(screen.getByTitle('Quote'));
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('pin button toggles pinning without expanding the widget', () => {
    const onTogglePin = vi.fn();
    renderContent(getInTabsContent(mockWidgets, { pinned: [], onTogglePin }));
    fireEvent.click(screen.getAllByTitle(/pin to main panel/i)[0]);
    expect(onTogglePin).toHaveBeenCalledWith('quote');
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('pinned tile shows the unpin action', () => {
    const onTogglePin = vi.fn();
    renderContent(getInTabsContent(mockWidgets, { pinned: ['quote'], onTogglePin }));
    fireEvent.click(screen.getByTitle(/unpin from main panel/i));
    expect(onTogglePin).toHaveBeenCalledWith('quote');
  });
});
