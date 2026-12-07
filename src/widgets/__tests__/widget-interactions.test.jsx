import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { LocaleProvider } from '../../i18n/LocaleContext';
import TodoWidget from '../todo/TodoWidget';
import NotesWidget from '../notes/NotesWidget';
import PomodoroWidget from '../pomodoro/PomodoroWidget';
import CountdownWidget from '../countdown/CountdownWidget';
import CalendarWidget from '../calendar/CalendarWidget';
import CryptoWidget from '../crypto/CryptoWidget';
import RSSWidget from '../rss/RSSWidget';
import QuoteWidget from '../quote/QuoteWidget';
import quotes from '../quote/quotes';

const renderW = (ui) =>
  render(<LocaleProvider config={null}>{ui}</LocaleProvider>);

beforeEach(() => {
  chrome.storage.sync._reset();
  chrome.storage.local._reset();
  vi.clearAllMocks();
  global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('TodoWidget interactions', () => {
  const addTask = async (text) => {
    const input = screen.getByPlaceholderText(/add a task/i);
    fireEvent.change(input, { target: { value: text } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await act(async () => {});
  };

  it('toggles a task done and updates the remaining counter', async () => {
    renderW(<TodoWidget />);
    await act(async () => {});
    await addTask('Task A');
    expect(screen.getByText('1 left')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByText('0 left')).toBeInTheDocument();
    expect(screen.getByText('Task A')).toHaveStyle({ textDecoration: 'line-through' });
  });

  it('cycles task priority', async () => {
    renderW(<TodoWidget />);
    await act(async () => {});
    await addTask('Task B');
    expect(screen.getByTitle('Medium priority')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Medium priority'));
    expect(screen.getByTitle('High priority')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('High priority'));
    expect(screen.getByTitle('Low priority')).toBeInTheDocument();
  });

  it('clears done tasks', async () => {
    renderW(<TodoWidget />);
    await act(async () => {});
    await addTask('Keep me');
    await addTask('Finish me');
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[1]);
    fireEvent.click(screen.getByRole('button', { name: /clear done/i }));
    expect(screen.getByText('Keep me')).toBeInTheDocument();
    expect(screen.queryByText('Finish me')).not.toBeInTheDocument();
  });
});

describe('NotesWidget interactions', () => {
  it('edits a note and renders markdown preview on blur', async () => {
    renderW(<NotesWidget />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /add note/i }));
    const textarea = screen.getByPlaceholderText(/write/i);
    fireEvent.change(textarea, { target: { value: 'Hello **bold** world' } });
    fireEvent.blur(textarea);
    const strong = document.querySelector('.notes-widget__preview strong');
    expect(strong).toBeTruthy();
    expect(strong.textContent).toBe('bold');
  });

  it('cycles note color and deletes a note', async () => {
    renderW(<NotesWidget />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /add note/i }));
    fireEvent.blur(screen.getByPlaceholderText(/write/i));
    const note = document.querySelector('.notes-widget__note');
    expect(note.style.borderLeftColor).toBe('var(--flavour-1)');
    fireEvent.click(screen.getByTitle(/change color/i));
    expect(note.style.borderLeftColor).toBe('var(--flavour-2)');
    const [, deleteBtn] = within(note).getAllByRole('button');
    fireEvent.click(deleteBtn);
    expect(document.querySelector('.notes-widget__note')).toBeNull();
    expect(screen.getByText(/no notes yet/i)).toBeInTheDocument();
  });
});

describe('PomodoroWidget interactions', () => {
  it('counts down while running and stops on pause', async () => {
    vi.useFakeTimers();
    renderW(<PomodoroWidget />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /start/i }));
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('24:59')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /pause/i }));
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.getByText('24:59')).toBeInTheDocument();
  });

  it('switches to break after a finished work session', async () => {
    vi.useFakeTimers();
    renderW(<PomodoroWidget />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /start/i }));
    act(() => { vi.advanceTimersByTime(25 * 60 * 1000); });
    expect(screen.getByText('Break')).toBeInTheDocument();
    expect(screen.getByText('05:00')).toBeInTheDocument();
    expect(screen.getByText(/sessions today: 1/i)).toBeInTheDocument();
  });

  it('adjusts work duration while idle', async () => {
    renderW(<PomodoroWidget />);
    await act(async () => {});
    const settings = document.querySelector('.pomodoro__settings');
    const [minusW, plusW] = within(settings).getAllByRole('button');
    fireEvent.click(plusW);
    expect(screen.getByText('30:00')).toBeInTheDocument();
    fireEvent.click(minusW);
    fireEvent.click(minusW);
    expect(screen.getByText('20:00')).toBeInTheDocument();
  });
});

describe('CountdownWidget interactions', () => {
  it('deletes an event', async () => {
    renderW(<CountdownWidget />);
    await act(async () => {});
    fireEvent.change(screen.getByPlaceholderText(/event name/i), { target: { value: 'Trip' } });
    fireEvent.change(screen.getByDisplayValue(''), { target: { value: '2099-06-01' } });
    fireEvent.click(screen.getByTitle(/add event/i));
    await act(async () => {});
    expect(screen.getByText('Trip')).toBeInTheDocument();
    const row = screen.getByText('Trip').closest('.wg-item');
    fireEvent.click(within(row).getByRole('button'));
    expect(screen.queryByText('Trip')).not.toBeInTheDocument();
    expect(screen.getByText(/no events/i)).toBeInTheDocument();
  });
});

describe('CalendarWidget interactions', () => {
  it('adds an event to the selected day and shows it', async () => {
    renderW(<CalendarWidget />);
    await act(async () => {});
    const input = screen.getByPlaceholderText(/event for selected day/i);
    fireEvent.change(input, { target: { value: 'Dentist' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await act(async () => {});
    expect(screen.getByText('Dentist')).toBeInTheDocument();
  });

  it('navigates between months', async () => {
    renderW(<CalendarWidget />);
    await act(async () => {});
    const label = document.querySelector('.calendar__month').textContent;
    fireEvent.click(screen.getByRole('button', { name: /next month/i }));
    expect(document.querySelector('.calendar__month').textContent).not.toBe(label);
    fireEvent.click(screen.getByRole('button', { name: /previous month/i }));
    expect(document.querySelector('.calendar__month').textContent).toBe(label);
  });
});

describe('CryptoWidget interactions', () => {
  it('adds a coin and refetches with it', async () => {
    renderW(<CryptoWidget />);
    await act(async () => {});
    const input = screen.getByPlaceholderText(/coin id/i);
    fireEvent.change(input, { target: { value: 'dogecoin' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await act(async () => {});
    const lastUrl = global.fetch.mock.calls.at(-1)[0];
    expect(lastUrl).toContain('dogecoin');
    expect(screen.getByText('dogecoin')).toBeInTheDocument();
  });

  it('removes a coin', async () => {
    renderW(<CryptoWidget />);
    await act(async () => {});
    const row = screen.getByText('bitcoin').closest('.wg-item');
    fireEvent.click(within(row).getByRole('button'));
    await act(async () => {});
    expect(screen.queryByText('bitcoin')).not.toBeInTheDocument();
  });
});

describe('RSSWidget interactions', () => {
  it('removes a feed chip', async () => {
    renderW(<RSSWidget />);
    await act(async () => {});
    const input = screen.getByPlaceholderText(/feed url/i);
    fireEvent.change(input, { target: { value: 'https://example.com/rss.xml' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await act(async () => {});
    const chip = screen.getByTitle('https://example.com/rss.xml');
    fireEvent.click(within(chip).getByRole('button'));
    await act(async () => {});
    expect(screen.queryByTitle('https://example.com/rss.xml')).not.toBeInTheDocument();
    expect(screen.getByText(/first RSS feed/i)).toBeInTheDocument();
  });
});

describe('QuoteWidget interactions', () => {
  it('filters quotes by category', async () => {
    renderW(<QuoteWidget />);
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: /all quotes/i }));
    fireEvent.click(screen.getByRole('button', { name: /^tech$/i }));
    const text = screen.getByRole('blockquote').textContent;
    const inTech = quotes
      .filter(q => q.category === 'tech')
      .some(q => text.includes(q.text.en));
    expect(inTech).toBe(true);
  });
});
