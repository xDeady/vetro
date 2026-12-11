import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { LocaleProvider } from '../../i18n/LocaleContext';
import BookmarksWidget from '../bookmarks/BookmarksWidget';
import TopSitesWidget from '../topsites/TopSitesWidget';
import HistoryWidget from '../history/HistoryWidget';
import RSSWidget, { parseFeed } from '../rss/RSSWidget';
import CryptoWidget from '../crypto/CryptoWidget';
import QuoteWidget from '../quote/QuoteWidget';
import quotes from '../quote/quotes';

const renderWithLocale = (ui) =>
  render(<LocaleProvider config={null}>{ui}</LocaleProvider>);

beforeEach(() => {
  chrome.storage.sync._reset();
  chrome.storage.local._reset();
  vi.clearAllMocks();
  // Keep tests offline: default fetch rejects
  global.fetch = vi.fn().mockRejectedValue(new Error('offline'));
});

describe('browser-API widgets outside extension', () => {
  it('BookmarksWidget shows extension-only fallback', async () => {
    renderWithLocale(<BookmarksWidget />);
    await act(async () => {});
    expect(screen.getByText(/browser extension/i)).toBeInTheDocument();
  });

  it('TopSitesWidget shows extension-only fallback', async () => {
    renderWithLocale(<TopSitesWidget />);
    await act(async () => {});
    expect(screen.getByText(/browser extension/i)).toBeInTheDocument();
  });

  it('HistoryWidget shows extension-only fallback', async () => {
    renderWithLocale(<HistoryWidget />);
    await act(async () => {});
    expect(screen.getByText(/browser extension/i)).toBeInTheDocument();
  });
});

describe('optional-permission widgets inside extension', () => {
  const saved = {};
  beforeEach(() => {
    for (const k of ['runtime', 'history', 'bookmarks', 'permissions']) {
      saved[k] = chrome[k];
    }
    chrome.runtime = { id: 'test-ext-id' };
  });
  afterEach(() => {
    for (const k of ['runtime', 'history', 'bookmarks', 'permissions']) {
      if (saved[k] === undefined) delete chrome[k];
      else chrome[k] = saved[k];
    }
  });

  it('HistoryWidget asks for history permission and loads entries after grant', async () => {
    chrome.history = undefined;
    chrome.permissions = {
      request: vi.fn(async () => {
        chrome.history = {
          search: vi.fn().mockResolvedValue([
            { id: '1', url: 'https://example.com/', title: 'Example', lastVisitTime: Date.now() },
          ]),
        };
        return true;
      }),
    };
    renderWithLocale(<HistoryWidget />);
    await act(async () => {});
    expect(screen.queryByText(/available only in the browser extension/i)).not.toBeInTheDocument();
    expect(screen.getByText(/history access is required/i)).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /grant access/i }));
    });
    expect(chrome.permissions.request).toHaveBeenCalledWith({ permissions: ['history'] });
    expect(screen.getByText('Example')).toBeInTheDocument();
  });

  it('HistoryWidget loads entries when permission is already granted', async () => {
    chrome.history = {
      search: vi.fn().mockResolvedValue([
        { id: '1', url: 'https://mozilla.org/', title: 'Mozilla', lastVisitTime: Date.now() },
      ]),
    };
    renderWithLocale(<HistoryWidget />);
    expect(await screen.findByText('Mozilla')).toBeInTheDocument();
    expect(chrome.history.search).toHaveBeenCalledWith({ text: '', startTime: 0, maxResults: 30 });
  });

  it('BookmarksWidget shows grant button when bookmarks permission is missing', async () => {
    chrome.bookmarks = undefined;
    chrome.permissions = { request: vi.fn().mockResolvedValue(false) };
    renderWithLocale(<BookmarksWidget />);
    await act(async () => {});
    expect(screen.queryByText(/available only in the browser extension/i)).not.toBeInTheDocument();
    expect(screen.getByText(/bookmark access is required/i)).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /grant access/i }));
    });
    expect(chrome.permissions.request).toHaveBeenCalledWith({ permissions: ['bookmarks'] });
  });
});

describe('RSSWidget', () => {
  it('renders empty state and adds a feed chip', async () => {
    renderWithLocale(<RSSWidget />);
    await act(async () => {});
    expect(screen.getByText(/first RSS feed/i)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/feed url/i), {
      target: { value: 'https://example.com/rss.xml' },
    });
    fireEvent.keyDown(screen.getByPlaceholderText(/feed url/i), { key: 'Enter' });
    await act(async () => {});
    expect(screen.getByText('example.com')).toBeInTheDocument();
  });

  it('parseFeed parses RSS items', () => {
    const xml = `<?xml version="1.0"?>
      <rss version="2.0"><channel>
        <item><title>Hello</title><link>https://a.b/1</link><pubDate>Mon, 01 Jan 2024 00:00:00 GMT</pubDate></item>
        <item><title>World</title><link>https://a.b/2</link></item>
      </channel></rss>`;
    const items = parseFeed(xml, 'https://a.b/rss');
    expect(items).toHaveLength(2);
    expect(items[0].title).toBe('Hello');
    expect(items[0].link).toBe('https://a.b/1');
  });

  it('parseFeed parses Atom entries', () => {
    const xml = `<?xml version="1.0"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry><title>Post</title><link href="https://a.b/post"/><updated>2024-01-01T00:00:00Z</updated></entry>
      </feed>`;
    const items = parseFeed(xml, 'https://a.b/atom');
    expect(items).toHaveLength(1);
    expect(items[0].link).toBe('https://a.b/post');
  });

  it('parseFeed throws on invalid XML', () => {
    expect(() => parseFeed('not xml at all <<<', 'x')).toThrow();
  });
});

describe('CryptoWidget', () => {
  it('shows error state when fetch fails', async () => {
    renderWithLocale(<CryptoWidget />);
    await act(async () => {});
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });

  it('renders prices when fetch succeeds', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        bitcoin: { usd: 50000, usd_24h_change: 2.5 },
        ethereum: { usd: 3000, usd_24h_change: -1.2 },
      }),
    });
    renderWithLocale(<CryptoWidget />);
    await act(async () => {});
    expect(screen.getByText('$50,000')).toBeInTheDocument();
    expect(screen.getByText('2.5%')).toBeInTheDocument();
  });
});

describe('QuoteWidget', () => {
  const authorName = (q) => (typeof q.author === 'string' ? q.author : q.author.en);

  it('renders a quote from the pool', async () => {
    renderWithLocale(<QuoteWidget />);
    await act(async () => {});
    const found = quotes.some(q => screen.queryByText(new RegExp(authorName(q), 'i')));
    expect(found).toBe(true);
  });

  it('renders quotes in the configured language', async () => {
    render(
      <LocaleProvider config={{ locale: { language: 'ru' } }}>
        <QuoteWidget />
      </LocaleProvider>
    );
    await act(async () => {});
    expect(screen.getByRole('blockquote').textContent).toMatch(/[А-Яа-яЁё]/);
  });

  it('has a non-trivial offline pool with all categories', () => {
    expect(quotes.length).toBeGreaterThanOrEqual(40);
    for (const cat of ['motivation', 'philosophy', 'tech']) {
      expect(quotes.filter(q => q.category === cat).length).toBeGreaterThanOrEqual(10);
    }
    for (const q of quotes) {
      expect(q.text.en).toBeTruthy();
      expect(q.text.ru).toBeTruthy();
    }
  });

  it('shuffle button changes the quote', async () => {
    renderWithLocale(<QuoteWidget />);
    await act(async () => {});
    const before = screen.getByRole('blockquote').textContent;
    fireEvent.click(screen.getByTitle(/next quote/i));
    const after = screen.getByRole('blockquote').textContent;
    expect(after).not.toBe(before);
  });
});
