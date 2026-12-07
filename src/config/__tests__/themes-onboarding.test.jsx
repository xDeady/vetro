import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocaleProvider } from '../../i18n/LocaleContext';
import { applyTheme, THEME_PRESETS, FONT_OPTIONS } from '../themes/presets';
import OnboardingWizard from '../onboarding/OnboardingWizard';
import '../../widget-platform/registerWidgets';

describe('applyTheme', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('style');
  });

  it('sets flavour and text CSS variables for a preset', () => {
    applyTheme('nord', 'Roboto');
    const style = document.documentElement.style;
    expect(style.getPropertyValue('--flavour-1')).toBe(THEME_PRESETS.nord.flavors[0]);
    expect(style.getPropertyValue('--text-primary')).toBe(THEME_PRESETS.nord.text[0]);
    expect(style.getPropertyValue('--font-family')).toContain('Roboto');
  });

  it('falls back to default preset for unknown id', () => {
    applyTheme('nope', 'Roboto');
    const style = document.documentElement.style;
    expect(style.getPropertyValue('--flavour-1')).toBe(THEME_PRESETS.default.flavors[0]);
  });

  it('injects a Google Fonts link once per font', () => {
    applyTheme('default', 'Inter');
    applyTheme('default', 'Inter');
    expect(document.querySelectorAll('#theme-font-Inter')).toHaveLength(1);
  });

  it('exposes at least 5 presets and several fonts', () => {
    expect(Object.keys(THEME_PRESETS).length).toBeGreaterThanOrEqual(5);
    expect(FONT_OPTIONS.length).toBeGreaterThanOrEqual(4);
  });
});

describe('OnboardingWizard', () => {
  const renderWizard = (onComplete = vi.fn()) => {
    render(
      <LocaleProvider config={null}>
        <OnboardingWizard onComplete={onComplete} />
      </LocaleProvider>
    );
    return onComplete;
  };

  it('starts on the welcome step with theme picker', () => {
    renderWizard();
    expect(screen.getByText('Welcome!')).toBeInTheDocument();
    expect(screen.getByText('Nord')).toBeInTheDocument();
  });

  it('navigates forward to widgets and back', () => {
    renderWizard();
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText('Todo List')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /back/i }));
    expect(screen.getByText('Welcome!')).toBeInTheDocument();
  });

  it('completes with chosen options', () => {
    const onComplete = renderWizard();
    fireEvent.click(screen.getByText('Dracula'));
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    fireEvent.click(screen.getByText('Pomodoro'));
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText('All set!')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /get started/i }));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        themePreset: 'dracula',
        enabled: expect.arrayContaining(['todo', 'quote', 'pomodoro']),
        mode: 'intabs',
      })
    );
  });

  it('toggles a widget off', () => {
    const onComplete = renderWizard();
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    fireEvent.click(screen.getByText('Todo List')); // default-enabled → disable
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    fireEvent.click(screen.getByRole('button', { name: /get started/i }));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: ['quote'] })
    );
  });
});
