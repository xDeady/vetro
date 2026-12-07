import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import DashboardMode from '../DashboardMode';

const mockWidgets = [
  { id: 'todo', name: 'Todo', Component: () => <div data-testid="todo-widget">Todo content</div>, storageKey: 'widget_todo', defaultState: {} },
  { id: 'quote', name: 'Quote', Component: () => <div data-testid="quote-widget">Quote content</div>, storageKey: 'widget_quote', defaultState: {} },
];

describe('DashboardMode', () => {
  it('renders all enabled widgets', () => {
    render(<DashboardMode widgets={mockWidgets} layout={{}} config={{}} activeTab={{}} onTabChange={() => {}} />);
    expect(screen.getByTestId('todo-widget')).toBeInTheDocument();
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('renders widget titles', () => {
    render(<DashboardMode widgets={mockWidgets} layout={{}} config={{}} activeTab={{}} onTabChange={() => {}} />);
    expect(screen.getByText('Todo')).toBeInTheDocument();
    expect(screen.getByText('Quote')).toBeInTheDocument();
  });

  it('renders empty state when no widgets', () => {
    render(<DashboardMode widgets={[]} layout={{}} config={{}} activeTab={{}} onTabChange={() => {}} />);
    expect(screen.getByText(/no widgets/i)).toBeInTheDocument();
  });
});
