import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { LocaleProvider } from '../../i18n/LocaleContext';
import TodoWidget from '../todo/TodoWidget';
import NotesWidget from '../notes/NotesWidget';
import PomodoroWidget from '../pomodoro/PomodoroWidget';
import CountdownWidget from '../countdown/CountdownWidget';
import CalendarWidget from '../calendar/CalendarWidget';
import { renderMarkdown } from '../notes/markdown';

const renderWithLocale = (ui) =>
  render(<LocaleProvider config={null}>{ui}</LocaleProvider>);

beforeEach(() => {
  chrome.storage.sync._reset();
  chrome.storage.sync.get.mockClear();
  chrome.storage.sync.set.mockClear();
});

describe('productivity widgets smoke', () => {
  it('TodoWidget renders and adds a task', async () => {
    renderWithLocale(<TodoWidget />);
    await act(async () => {});
    const input = screen.getByPlaceholderText(/add a task/i);
    fireEvent.change(input, { target: { value: 'Buy milk' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(chrome.storage.sync.set).toHaveBeenCalled();
  });

  it('NotesWidget renders and adds a note', async () => {
    renderWithLocale(<NotesWidget />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /add note/i }));
    expect(screen.getByPlaceholderText(/write/i)).toBeInTheDocument();
  });

  it('PomodoroWidget renders timer display', async () => {
    renderWithLocale(<PomodoroWidget />);
    await act(async () => {});
    expect(screen.getByText('25:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });

  it('CountdownWidget renders and adds an event', async () => {
    renderWithLocale(<CountdownWidget />);
    await act(async () => {});
    fireEvent.change(screen.getByPlaceholderText(/event name/i), { target: { value: 'Release' } });
    fireEvent.change(screen.getByDisplayValue(''), { target: { value: '2099-01-01' } });
    fireEvent.click(screen.getByTitle(/add event/i));
    expect(screen.getByText('Release')).toBeInTheDocument();
  });

  it('CalendarWidget renders current month grid', async () => {
    renderWithLocale(<CalendarWidget />);
    await act(async () => {});
    expect(screen.getAllByRole('button').length).toBeGreaterThan(28);
  });
});

describe('renderMarkdown', () => {
  it('renders bold, italic and code', () => {
    render(<div data-testid="md">{renderMarkdown('a **b** *c* `d`')}</div>);
    const el = screen.getByTestId('md');
    expect(el.querySelector('strong').textContent).toBe('b');
    expect(el.querySelector('em').textContent).toBe('c');
    expect(el.querySelector('code').textContent).toBe('d');
  });

  it('renders line breaks', () => {
    render(<div data-testid="md2">{renderMarkdown('one\ntwo')}</div>);
    expect(screen.getByTestId('md2').querySelector('br')).toBeInTheDocument();
  });
});
