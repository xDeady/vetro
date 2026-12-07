import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocaleProvider } from '../../../i18n/LocaleContext';
import StatusBar from '../StatusBar';

const config = {
  clock: { format: 'H:i' },
  weather: { enabled: false },
  fastlink: { enabled: false },
};

const tabs = [
  { id: 'a', name: 'alpha', flavour: '#7daea3', categories: [] },
  { id: 'b', name: 'beta', flavour: '#e78a4e', categories: [], hidden: true },
];

const renderBar = (props = {}) =>
  render(
    <LocaleProvider config={null}>
      <StatusBar
        tabs={tabs}
        activeTab={tabs[0]}
        onTabChange={() => {}}
        config={config}
        weather={null}
        isPeeking={false}
        {...props}
      />
    </LocaleProvider>
  );

describe('StatusBar — hidden tabs peek', () => {
  it('hides hidden tabs when not peeking', () => {
    renderBar();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('shows hidden tabs while peeking', () => {
    renderBar({ isPeeking: true });
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('clicking a revealed hidden tab selects it without cancelling peek', () => {
    const onTabChange = vi.fn();
    // no onStopPeeking prop anymore — peek is controlled by Alt+H only
    renderBar({ isPeeking: true, onTabChange });
    fireEvent.click(screen.getAllByRole('button')[1]);
    expect(onTabChange).toHaveBeenCalledWith(tabs[1]);
  });
});
