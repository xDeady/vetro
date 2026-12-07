import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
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
];

describe('InTabsMode', () => {
  it('renders nothing (returns null) — injection is via extraContent prop', () => {
    const { container } = render(
      <InTabsMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('getInTabsContent returns category-style JSX for each widget', () => {
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    expect(screen.getByText('Quote')).toBeInTheDocument();
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('getInTabsContent returns null for empty widget list', () => {
    expect(getInTabsContent([])).toBeNull();
    expect(getInTabsContent(null)).toBeNull();
  });
});
