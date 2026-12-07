import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocaleProvider } from '../../i18n/LocaleContext';
import ConfigModal from '../ConfigModal';
import '../../widget-platform/registerWidgets';

const makeConfig = () => ({
  globalBackground: '',
  locale: { language: 'en' },
  weather: { enabled: false },
  clock: { format: 'H:i' },
  search: { engines: { g: ['https://google.com/search?q=', 'Google'] }, defaultEngine: 'g' },
  fastlink: { enabled: false },
  interface: { openLastVisitedTab: false, glassEffect: 0, tabAnimation: 'fade' },
  tabs: [
    { id: 'a', name: 'alpha', flavour: '#7daea3', background_url: '', categories: [] },
    { id: 'b', name: 'beta', flavour: '#e78a4e', background_url: '', categories: [], hidden: true },
  ],
});

const renderModal = ({ config = makeConfig(), isPeeking = false, onSave = vi.fn() } = {}) => {
  render(
    <LocaleProvider config={config}>
      <ConfigModal
        isOpen
        onClose={() => {}}
        config={config}
        onSave={onSave}
        onReset={() => {}}
        isPeeking={isPeeking}
      />
    </LocaleProvider>
  );
  return onSave;
};

const openTabsSection = () =>
  fireEvent.click(screen.getByRole('button', { name: /^tabs$/i }));

describe('ConfigModal — hidden tabs privacy', () => {
  it('does not list hidden tabs by default', () => {
    renderModal();
    openTabsSection();
    expect(screen.getByDisplayValue('alpha')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('beta')).not.toBeInTheDocument();
    expect(screen.queryByText('hidden')).not.toBeInTheDocument();
  });

  it('lists hidden tabs with a badge when peeking (Alt+H)', () => {
    renderModal({ isPeeking: true });
    openTabsSection();
    expect(screen.getByDisplayValue('beta')).toBeInTheDocument();
    expect(screen.getByText('hidden')).toBeInTheDocument();
  });

  it('unhides a tab via the eye toggle while peeking', () => {
    const onSave = renderModal({ isPeeking: true });
    openTabsSection();
    fireEvent.click(screen.getByTitle('Show tab'));
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(onSave.mock.calls[0][0].tabs.find(t => t.id === 'b').hidden).toBe(false);
  });

  it('hiding a tab removes its editor from the list right away', () => {
    const onSave = renderModal();
    openTabsSection();
    fireEvent.click(screen.getByTitle('Hide tab'));
    expect(screen.queryByDisplayValue('alpha')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(onSave.mock.calls[0][0].tabs[0].hidden).toBe(true);
  });

  it('tab editors keep correct indices when some tabs are filtered out', () => {
    const onSave = renderModal({ isPeeking: true });
    openTabsSection();
    // rename the second (hidden) tab — must update tab id 'b', not 'a'
    const betaInput = screen.getByDisplayValue('beta');
    fireEvent.change(betaInput, { target: { value: 'renamed' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    const saved = onSave.mock.calls[0][0];
    expect(saved.tabs[0].name).toBe('alpha');
    expect(saved.tabs[1].name).toBe('renamed');
  });
});
