import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, renderHook } from '@testing-library/react';
import { _clearRegistry, registerWidget } from '../WidgetRegistry';
import WidgetRuntime from '../WidgetRuntime';

const QuoteWidget = () => <div data-testid="quote-widget">Quote content</div>;

beforeEach(() => {
  _clearRegistry();
  registerWidget({
    id: 'quote',
    name: 'Quote',
    Component: QuoteWidget,
    storageKey: 'widget_quote',
    defaultState: {},
    supportedModes: ['intabs', 'sidebar', 'dashboard', 'tabaswidget'],
  });
});

const makeRuntime = (mode, enabled = ['quote']) =>
  renderHook(() =>
    WidgetRuntime.useRuntime({ mode, enabled, layout: {} }, {}, null, () => {})
  );

describe('WidgetRuntime.useRuntime', () => {
  it('returns sidebarElement in sidebar mode', () => {
    const { result } = makeRuntime('sidebar');
    render(<div>{result.current.sidebarElement}</div>);
    // SidebarMode renders a toggle button
    expect(screen.getByRole('button', { name: /widgets/i })).toBeInTheDocument();
  });

  it('returns extraContent in intabs mode', () => {
    const { result } = makeRuntime('intabs');
    render(<div>{result.current.extraContent}</div>);
    expect(screen.getByText('Quote')).toBeInTheDocument();
  });

  it('returns dashboardContent in dashboard mode', () => {
    const { result } = makeRuntime('dashboard');
    render(<div>{result.current.dashboardContent}</div>);
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('returns widgetContent in tabaswidget mode for a tab with widgetId', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime(
        { mode: 'tabaswidget', enabled: ['quote'], layout: {} },
        {},
        { id: 'focus', widgetId: 'quote' },
        () => {}
      )
    );
    render(<div>{result.current.widgetContent}</div>);
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('tabaswidget mode ignores the enabled list — tab assignment is the opt-in', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime(
        { mode: 'tabaswidget', enabled: [], layout: {} },
        {},
        { id: 'focus', widgetId: 'quote' },
        () => {}
      )
    );
    render(<div>{result.current.widgetContent}</div>);
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('dashboard mode renders content even with no widgets enabled (empty state)', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime({ mode: 'dashboard', enabled: [], layout: {} }, {}, null, () => {})
    );
    render(<div>{result.current.dashboardContent}</div>);
    expect(screen.getByText(/no widgets/i)).toBeInTheDocument();
  });

  it('returns null extraContent when no widgets enabled', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime({ mode: 'intabs', enabled: [], layout: {} }, {}, null, () => {})
    );
    expect(result.current.extraContent).toBeNull();
  });

  it('renders pinnedContent for pinned widgets even when not enabled', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime(
        { mode: 'intabs', enabled: [], layout: {}, pinned: ['quote'] },
        {}, null, () => {}, () => {}
      )
    );
    render(<div>{result.current.pinnedContent}</div>);
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });

  it('pinnedContent is null when nothing is pinned', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime({ mode: 'intabs', enabled: ['quote'], layout: {}, pinned: [] }, {}, null, () => {})
    );
    expect(result.current.pinnedContent).toBeNull();
  });
});
