import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SidebarMode from '../SidebarMode';

const mockWidgets = [
  {
    id: 'quote',
    name: 'Quote',
    Component: () => <div data-testid="quote-widget">Quote</div>,
    storageKey: 'widget_quote',
    defaultState: {},
    supportedModes: ['sidebar'],
  },
];

describe('SidebarMode', () => {
  it('renders toggle button', () => {
    render(<SidebarMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />);
    expect(screen.getByRole('button', { name: /widgets/i })).toBeInTheDocument();
  });

  it('sidebar is hidden by default', () => {
    render(<SidebarMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />);
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('toggle button opens sidebar', () => {
    render(<SidebarMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /widgets/i }));
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('toggle button closes sidebar when open', () => {
    render(<SidebarMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />);
    const btn = screen.getByRole('button', { name: /widgets/i });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });

  it('close button inside the panel closes sidebar', () => {
    render(<SidebarMode widgets={mockWidgets} config={{}} activeTab={{}} onTabChange={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /^widgets$/i }));
    fireEvent.click(screen.getByRole('button', { name: /close widgets/i }));
    expect(screen.queryByTestId('quote-widget')).not.toBeInTheDocument();
  });
});
