# Extension Shell + Widget Platform Foundation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Package the startpage as a Chrome/Firefox MV3 extension and build the widget platform foundation (registry, storage, 4 placement modes) without changing any existing UI code, so widgets from Plans 2–4 can be plugged in.

**Architecture:** A thin `extensionStorage` shim wraps `browser.storage.sync` (with localStorage fallback for Vite dev), feeding two new hooks: `useWidgetPlatform` (mode + enabled list) and `useWidgetStorage` (per-widget data). `WidgetRuntime` reads the active mode and renders one of four mode components. InTabsMode injects widget JSX into `TabCard` via a new `extraContent` prop; SidebarMode renders a floating panel; DashboardMode renders a full-screen grid; TabAsWidgetMode renders a widget inside a tab configured with `widgetId`.

**Tech Stack:** React 19, Vite 8, Vitest + @testing-library/react (new), WebExtensions API (MV3), browser.storage.sync, localStorage fallback.

**Spec:** `docs/superpowers/specs/2026-06-02-browser-extension-features-design.md`

**Plans 2–4 (to follow):**
- Plan 2: Productivity widgets (Todo, Notes, Pomodoro, Countdown, Calendar)
- Plan 3: Browser + Info widgets (Bookmarks, TopSites, History, RSS, Crypto, Quote)
- Plan 4: Theme presets, Export/Import, Onboarding wizard

---

## Prerequisites

```bash
# Initialise git if not already done
git init && git add -A && git commit -m "chore: initial commit"
```

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `public/manifest.json` | Create | MV3 extension manifest |
| `vite.config.js` | Modify | Add Vitest config |
| `src/test-setup.js` | Create | Global mocks (chrome, browser APIs) |
| `src/utils/extensionStorage.js` | Create | browser.storage.sync shim with localStorage fallback |
| `src/hooks/useWidgetPlatform.js` | Create | Reads/writes `widgetPlatform` key (mode, enabled, layout) |
| `src/widget-platform/WidgetRegistry.js` | Create | Register/get/list widget descriptors |
| `src/widget-platform/useWidgetStorage.js` | Create | Per-widget state backed by extensionStorage |
| `src/widget-platform/WidgetRuntime.jsx` | Create | Selects and renders the active mode component |
| `src/widget-platform/InTabsMode.jsx` | Create | Provides extraContent JSX for TabCard injection |
| `src/widget-platform/SidebarMode.jsx` | Create | Sliding panel with widget list |
| `src/widget-platform/SidebarMode.css` | Create | Sidebar styles using existing CSS vars |
| `src/widget-platform/DashboardMode.jsx` | Create | Full-width widget grid replacing TabCarousel |
| `src/widget-platform/DashboardMode.css` | Create | Dashboard grid styles |
| `src/widget-platform/TabAsWidgetMode.jsx` | Create | Renders widget inside a tab with `widgetId` |
| `src/components/content/TabCard.jsx` | Modify | Accept `extraContent` prop + `widgetId` tab support |
| `src/components/content/TabCarousel.jsx` | Modify | Pass `extraContent` through to TabCard |
| `src/App.jsx` | Modify | Add useWidgetPlatform + WidgetRuntime |
| `src/config/ConfigModal.jsx` | Modify | Add "Widgets" settings section |

---

## Task 1: Vitest Testing Setup

**Files:**
- Modify: `vite.config.js`
- Create: `src/test-setup.js`
- Modify: `package.json` (scripts)

- [ ] **Step 1.1: Install testing dependencies**

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom jsdom @vitest/coverage-v8
```

Expected: packages installed, no peer-dep errors.

- [ ] **Step 1.2: Update vite.config.js**

Read the current file first, then replace entirely:

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.js',
  },
});
```

- [ ] **Step 1.3: Create src/test-setup.js**

```js
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock browser.storage.sync (Chrome/Firefox extension API)
const makeStorageMock = () => {
  const store = {};
  return {
    get: vi.fn((keys) => {
      const keyList = Array.isArray(keys) ? keys : [keys];
      return Promise.resolve(
        Object.fromEntries(keyList.map((k) => [k, store[k] ?? null]))
      );
    }),
    set: vi.fn((items) => {
      Object.assign(store, items);
      return Promise.resolve();
    }),
    _store: store,
    _reset: () => { Object.keys(store).forEach((k) => delete store[k]); },
  };
};

global.chrome = {
  storage: {
    sync: makeStorageMock(),
    local: makeStorageMock(),
  },
};
```

- [ ] **Step 1.4: Add test scripts to package.json**

Edit `package.json` scripts section:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

- [ ] **Step 1.5: Smoke-test the setup**

Create `src/utils/__tests__/smoke.test.js`:

```js
import { describe, it, expect } from 'vitest';

describe('vitest setup', () => {
  it('globals work', () => {
    expect(1 + 1).toBe(2);
  });

  it('chrome mock is available', () => {
    expect(chrome.storage.sync.get).toBeDefined();
  });
});
```

Run:
```bash
npm test
```
Expected: `1 passed` (smoke test).

- [ ] **Step 1.6: Commit**

```bash
git add vite.config.js src/test-setup.js package.json package-lock.json src/utils/__tests__/smoke.test.js
git commit -m "chore: add vitest + testing-library setup with chrome storage mock"
```

---

## Task 2: manifest.json (Chrome + Firefox MV3)

**Files:**
- Create: `public/manifest.json`

- [ ] **Step 2.1: Create public/manifest.json**

```json
{
  "manifest_version": 3,
  "name": "Glassmorphic Startpage",
  "version": "2.0.0",
  "description": "A beautiful glassmorphism new tab page with widgets.",
  "chrome_url_overrides": {
    "newtab": "index.html"
  },
  "browser_specific_settings": {
    "gecko": {
      "id": "glassmorphic@startpage",
      "strict_min_version": "109.0"
    }
  },
  "permissions": [
    "storage",
    "topSites"
  ],
  "optional_permissions": [
    "bookmarks",
    "history",
    "notifications"
  ],
  "icons": {
    "48": "favicon.svg",
    "128": "favicon.svg"
  }
}
```

Note: `bookmarks`, `history`, and `notifications` are optional — requested lazily when the user enables those widgets (Plans 2–3). `topSites` is always-on (no sensitive data).

- [ ] **Step 2.2: Verify build includes manifest**

```bash
npm run build && ls dist/
```

Expected output includes: `manifest.json  index.html  favicon.svg  icons.svg`

- [ ] **Step 2.3: Commit**

```bash
git add public/manifest.json
git commit -m "feat: add MV3 manifest for Chrome + Firefox"
```

---

## Task 3: extensionStorage Utility

**Files:**
- Create: `src/utils/extensionStorage.js`
- Create: `src/utils/__tests__/extensionStorage.test.js`

- [ ] **Step 3.1: Write the failing tests**

Create `src/utils/__tests__/extensionStorage.test.js`:

```js
import { describe, it, expect, beforeEach } from 'vitest';
import { extensionStorage } from '../extensionStorage';

beforeEach(() => {
  chrome.storage.sync._reset();
  chrome.storage.sync.get.mockClear();
  chrome.storage.sync.set.mockClear();
  localStorage.clear();
});

describe('extensionStorage.set', () => {
  it('calls chrome.storage.sync.set when chrome API is available', async () => {
    await extensionStorage.set({ foo: 'bar' });
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({ foo: 'bar' });
  });
});

describe('extensionStorage.get', () => {
  it('calls chrome.storage.sync.get when chrome API is available', async () => {
    await extensionStorage.set({ x: 42 });
    const result = await extensionStorage.get(['x']);
    expect(result.x).toBe(42);
  });

  it('returns null for missing keys', async () => {
    const result = await extensionStorage.get(['missing']);
    expect(result.missing).toBeNull();
  });

  it('accepts a single string key', async () => {
    await extensionStorage.set({ y: 'hello' });
    const result = await extensionStorage.get('y');
    expect(result.y).toBe('hello');
  });
});
```

- [ ] **Step 3.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../extensionStorage'`

- [ ] **Step 3.3: Implement src/utils/extensionStorage.js**

```js
// Unified storage: browser.storage.sync when available, localStorage otherwise.
const getAPI = () => {
  if (typeof chrome !== 'undefined' && chrome?.storage?.sync) return chrome.storage.sync;
  if (typeof browser !== 'undefined' && browser?.storage?.sync) return browser.storage.sync;
  return null;
};

export const extensionStorage = {
  get: async (keys) => {
    const api = getAPI();
    if (api) return api.get(keys);
    const keyList = Array.isArray(keys) ? keys : [keys];
    return Object.fromEntries(
      keyList.map((k) => {
        try { return [k, JSON.parse(localStorage.getItem(`ext:${k}`))]; }
        catch { return [k, null]; }
      })
    );
  },

  set: async (items) => {
    const api = getAPI();
    if (api) return api.set(items);
    for (const [k, v] of Object.entries(items)) {
      localStorage.setItem(`ext:${k}`, JSON.stringify(v));
    }
  },
};
```

- [ ] **Step 3.4: Run tests — expect pass**

```bash
npm test
```

Expected: all tests in `extensionStorage.test.js` pass.

- [ ] **Step 3.5: Commit**

```bash
git add src/utils/extensionStorage.js src/utils/__tests__/extensionStorage.test.js
git commit -m "feat: add extensionStorage shim (browser.storage.sync + localStorage fallback)"
```

---

## Task 4: useWidgetPlatform Hook

**Files:**
- Create: `src/hooks/useWidgetPlatform.js`
- Create: `src/hooks/__tests__/useWidgetPlatform.test.js`

- [ ] **Step 4.1: Write failing tests**

Create `src/hooks/__tests__/useWidgetPlatform.test.js`:

```js
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useWidgetPlatform from '../useWidgetPlatform';

// Mock extensionStorage
vi.mock('../../utils/extensionStorage', () => ({
  extensionStorage: {
    get: vi.fn().mockResolvedValue({ widgetPlatform: null }),
    set: vi.fn().mockResolvedValue(undefined),
  },
}));

import { extensionStorage } from '../../utils/extensionStorage';

beforeEach(() => {
  vi.clearAllMocks();
  extensionStorage.get.mockResolvedValue({ widgetPlatform: null });
});

describe('useWidgetPlatform', () => {
  it('returns default state on first load', async () => {
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    expect(result.current.widgetPlatform.mode).toBe('intabs');
    expect(result.current.widgetPlatform.enabled).toEqual([]);
  });

  it('loads persisted state from storage', async () => {
    extensionStorage.get.mockResolvedValue({
      widgetPlatform: { mode: 'sidebar', enabled: ['todo'], layout: {} },
    });
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    expect(result.current.widgetPlatform.mode).toBe('sidebar');
    expect(result.current.widgetPlatform.enabled).toEqual(['todo']);
  });

  it('updateWidgetPlatform merges and persists changes', async () => {
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    act(() => {
      result.current.updateWidgetPlatform({ mode: 'dashboard' });
    });
    expect(result.current.widgetPlatform.mode).toBe('dashboard');
    expect(extensionStorage.set).toHaveBeenCalledWith(
      expect.objectContaining({ widgetPlatform: expect.objectContaining({ mode: 'dashboard' }) })
    );
  });
});
```

- [ ] **Step 4.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../useWidgetPlatform'`

- [ ] **Step 4.3: Implement src/hooks/useWidgetPlatform.js**

```js
import { useState, useEffect } from 'react';
import { extensionStorage } from '../utils/extensionStorage';

const DEFAULT_WIDGET_PLATFORM = {
  mode: 'intabs',   // 'intabs' | 'sidebar' | 'dashboard' | 'tabaswidget'
  enabled: [],       // ordered list of widget IDs to show
  layout: {},        // dashboard grid positions: { [widgetId]: { col, row, w, h } }
};

export default function useWidgetPlatform() {
  const [widgetPlatform, setWidgetPlatform] = useState(DEFAULT_WIDGET_PLATFORM);

  useEffect(() => {
    extensionStorage.get(['widgetPlatform']).then((result) => {
      if (result.widgetPlatform) setWidgetPlatform(result.widgetPlatform);
    });
  }, []);

  const updateWidgetPlatform = (updates) => {
    setWidgetPlatform((prev) => {
      const next = { ...prev, ...updates };
      extensionStorage.set({ widgetPlatform: next });
      return next;
    });
  };

  return { widgetPlatform, updateWidgetPlatform };
}
```

- [ ] **Step 4.4: Run tests — expect pass**

```bash
npm test
```

Expected: all `useWidgetPlatform` tests pass.

- [ ] **Step 4.5: Commit**

```bash
git add src/hooks/useWidgetPlatform.js src/hooks/__tests__/useWidgetPlatform.test.js
git commit -m "feat: add useWidgetPlatform hook (mode, enabled, layout)"
```

---

## Task 5: WidgetRegistry

**Files:**
- Create: `src/widget-platform/WidgetRegistry.js`
- Create: `src/widget-platform/__tests__/WidgetRegistry.test.js`

- [ ] **Step 5.1: Write failing tests**

Create `src/widget-platform/__tests__/WidgetRegistry.test.js`:

```js
import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerWidget,
  getWidget,
  getAllWidgets,
  getEnabledWidgets,
  _clearRegistry,
} from '../WidgetRegistry';

const mockWidget = (id) => ({
  id,
  name: `Widget ${id}`,
  icon: 'Box',
  supportedModes: ['intabs', 'sidebar', 'dashboard', 'tabaswidget'],
  defaultSize: { w: 1, h: 1 },
  Component: () => null,
  storageKey: `widget_${id}`,
  defaultState: {},
});

beforeEach(() => _clearRegistry());

describe('registerWidget', () => {
  it('registers a widget by id', () => {
    registerWidget(mockWidget('todo'));
    expect(getWidget('todo')).toBeDefined();
  });

  it('throws if id is missing', () => {
    expect(() => registerWidget({ Component: () => null })).toThrow();
  });

  it('throws if Component is missing', () => {
    expect(() => registerWidget({ id: 'x' })).toThrow();
  });
});

describe('getWidget', () => {
  it('returns null for unknown id', () => {
    expect(getWidget('nope')).toBeNull();
  });
});

describe('getAllWidgets', () => {
  it('returns all registered widgets', () => {
    registerWidget(mockWidget('a'));
    registerWidget(mockWidget('b'));
    expect(getAllWidgets()).toHaveLength(2);
  });
});

describe('getEnabledWidgets', () => {
  it('returns only registered widgets matching the enabled list', () => {
    registerWidget(mockWidget('todo'));
    registerWidget(mockWidget('notes'));
    const result = getEnabledWidgets(['todo', 'unknown', 'notes']);
    expect(result.map((w) => w.id)).toEqual(['todo', 'notes']);
  });

  it('preserves enabled list order', () => {
    registerWidget(mockWidget('a'));
    registerWidget(mockWidget('b'));
    expect(getEnabledWidgets(['b', 'a']).map((w) => w.id)).toEqual(['b', 'a']);
  });
});
```

- [ ] **Step 5.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — module not found.

- [ ] **Step 5.3: Implement src/widget-platform/WidgetRegistry.js**

```js
const _registry = new Map();

export const registerWidget = (descriptor) => {
  if (!descriptor.id || !descriptor.Component) {
    throw new Error("Widget descriptor must have 'id' and 'Component'");
  }
  _registry.set(descriptor.id, descriptor);
};

export const getWidget = (id) => _registry.get(id) ?? null;

export const getAllWidgets = () => [..._registry.values()];

export const getEnabledWidgets = (enabledIds) =>
  enabledIds.flatMap((id) => {
    const w = _registry.get(id);
    return w ? [w] : [];
  });

// Only for tests — never call in production code
export const _clearRegistry = () => _registry.clear();
```

- [ ] **Step 5.4: Run tests — expect pass**

```bash
npm test
```

Expected: all WidgetRegistry tests pass.

- [ ] **Step 5.5: Commit**

```bash
git add src/widget-platform/WidgetRegistry.js src/widget-platform/__tests__/WidgetRegistry.test.js
git commit -m "feat: add WidgetRegistry (register/get/getEnabled)"
```

---

## Task 6: useWidgetStorage Hook

**Files:**
- Create: `src/widget-platform/useWidgetStorage.js`
- Create: `src/widget-platform/__tests__/useWidgetStorage.test.js`

- [ ] **Step 6.1: Write failing tests**

Create `src/widget-platform/__tests__/useWidgetStorage.test.js`:

```js
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useWidgetStorage from '../useWidgetStorage';

vi.mock('../../utils/extensionStorage', () => ({
  extensionStorage: {
    get: vi.fn().mockResolvedValue({}),
    set: vi.fn().mockResolvedValue(undefined),
  },
}));

import { extensionStorage } from '../../utils/extensionStorage';

beforeEach(() => vi.clearAllMocks());

describe('useWidgetStorage', () => {
  it('starts with defaultState when storage is empty', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: null });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [] })
    );
    await act(async () => {});
    expect(result.current[0]).toEqual({ tasks: [] });
  });

  it('loads persisted state from storage', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: { tasks: ['Buy milk'] } });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [] })
    );
    await act(async () => {});
    expect(result.current[0].tasks).toEqual(['Buy milk']);
  });

  it('update(object) merges and persists', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: null });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [], done: 0 })
    );
    await act(async () => {});
    act(() => result.current[1]({ done: 5 }));
    expect(result.current[0].done).toBe(5);
    expect(extensionStorage.set).toHaveBeenCalledWith(
      expect.objectContaining({ widget_todo: expect.objectContaining({ done: 5 }) })
    );
  });

  it('update(fn) receives previous state', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: { tasks: ['a'] } });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [] })
    );
    await act(async () => {});
    act(() => result.current[1]((prev) => ({ tasks: [...prev.tasks, 'b'] })));
    expect(result.current[0].tasks).toEqual(['a', 'b']);
  });
});
```

- [ ] **Step 6.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — module not found.

- [ ] **Step 6.3: Implement src/widget-platform/useWidgetStorage.js**

```js
import { useState, useEffect, useCallback } from 'react';
import { extensionStorage } from '../utils/extensionStorage';

export default function useWidgetStorage(storageKey, defaultState) {
  const [state, setState] = useState(defaultState);

  useEffect(() => {
    extensionStorage.get([storageKey]).then((result) => {
      if (result[storageKey] != null) setState(result[storageKey]);
    });
  }, [storageKey]);

  const update = useCallback(
    (updater) => {
      setState((prev) => {
        const next =
          typeof updater === 'function'
            ? updater(prev)
            : { ...prev, ...updater };
        extensionStorage.set({ [storageKey]: next });
        return next;
      });
    },
    [storageKey]
  );

  return [state, update];
}
```

- [ ] **Step 6.4: Run tests — expect pass**

```bash
npm test
```

Expected: all useWidgetStorage tests pass.

- [ ] **Step 6.5: Commit**

```bash
git add src/widget-platform/useWidgetStorage.js src/widget-platform/__tests__/useWidgetStorage.test.js
git commit -m "feat: add useWidgetStorage hook (per-widget state backed by extensionStorage)"
```

---

## Task 7: InTabsMode — Widget Injection into TabCard

**Files:**
- Create: `src/widget-platform/InTabsMode.jsx`
- Create: `src/widget-platform/__tests__/InTabsMode.test.jsx`
- Modify: `src/components/content/TabCard.jsx` (add `extraContent` prop)
- Modify: `src/components/content/TabCarousel.jsx` (pass `extraContent` through)

- [ ] **Step 7.1: Modify TabCard.jsx — add extraContent prop**

Read `src/components/content/TabCard.jsx`, then apply this change. Find the closing `</div>` of `.tab-card__content` and add `{extraContent}` just before it:

Old:
```jsx
      {/* Правая часть с категориями и ссылками */}
      <div className="tab-card__content">
        {categories.length > 0 ? (
```

New:
```jsx
      {/* Правая часть с категориями и ссылками */}
      <div className="tab-card__content">
        {tab.widgetId && widgetContent ? widgetContent : categories.length > 0 ? (
```

Actually, make the full change to the TabCard component signature and content:

Change the function signature from:
```jsx
const TabCard = ({ tab, isActive }) => {
```
to:
```jsx
const TabCard = ({ tab, isActive, extraContent, widgetContent }) => {
```

And change the `.tab-card__content` render from:
```jsx
      <div className="tab-card__content">
        {categories.length > 0 ? (
          categories.map((category, catIndex) => (
            ...
          ))
        ) : (
          <div className="tab-card__empty">{t('tabCard.noLinks')}</div>
        )}
      </div>
```
to:
```jsx
      <div className="tab-card__content">
        {tab.widgetId && widgetContent
          ? widgetContent
          : categories.length > 0
          ? categories.map((category, catIndex) => (
              <div key={catIndex} className="tab-card__category">
                <h3 className="tab-card__category-title">{category.name || 'Category'}</h3>
                <div className="tab-card__links">
                  {(category.links || []).map((link, linkIndex) => {
                    const IconComponent = getIcon(link.icon);
                    return (
                      <a
                        key={linkIndex}
                        href={link.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tab-card__link"
                        title={link.fullName || link.name}
                      >
                        <div className="tab-card__link-icon-wrapper">
                          <IconComponent
                            size={24}
                            style={{ color: link.iconColor || '#ffffff' }}
                          />
                        </div>
                        <span className="tab-card__link-name">{link.name || 'link'}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))
          : (
            <div className="tab-card__empty">{t('tabCard.noLinks')}</div>
          )}
        {extraContent}
      </div>
```

- [ ] **Step 7.2: Modify TabCarousel.jsx — pass extraContent through**

Read `src/components/content/TabCarousel.jsx`. Add `extraContent` and `widgetContent` props and pass them to `TabCard`. The exact change depends on the file — add both props to TabCarousel's signature and forward to TabCard:

```jsx
// Find where TabCard is rendered and add the props:
<TabCard
  tab={tab}
  isActive={tab.id === activeTab?.id}
  extraContent={extraContent}
  widgetContent={widgetContent}
/>
```

And in TabCarousel's prop signature add `extraContent, widgetContent`:
```jsx
const TabCarousel = ({ tabs, activeTab, onTabChange, animation, direction, extraContent, widgetContent }) => {
```

- [ ] **Step 7.3: Write tests for InTabsMode**

Create `src/widget-platform/__tests__/InTabsMode.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import InTabsMode from '../InTabsMode';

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
    const { getInTabsContent } = require('../InTabsMode');
    render(<div>{getInTabsContent(mockWidgets)}</div>);
    expect(screen.getByText('Quote')).toBeInTheDocument();
    expect(screen.getByTestId('quote-widget')).toBeInTheDocument();
  });
});
```

- [ ] **Step 7.4: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../InTabsMode'`

- [ ] **Step 7.5: Implement src/widget-platform/InTabsMode.jsx**

```jsx
import React from 'react';

// Returns widget panels styled as tab categories — injected via TabCard's extraContent prop.
export function getInTabsContent(widgets) {
  if (!widgets || widgets.length === 0) return null;
  return (
    <>
      {widgets.map(({ id, name, Component }) => (
        <div key={id} className="tab-card__category">
          <h3
            className="tab-card__category-title"
            style={{ borderLeftColor: 'var(--gl-border-med)' }}
          >
            {name}
          </h3>
          <Component />
        </div>
      ))}
    </>
  );
}

// WidgetRuntime uses this in 'intabs' mode.
// It returns null itself — the content is provided to TabCard via the extraContent prop in App.jsx.
export default function InTabsMode() {
  return null;
}
```

- [ ] **Step 7.6: Run tests — expect pass**

```bash
npm test
```

Expected: all InTabsMode tests pass.

- [ ] **Step 7.7: Commit**

```bash
git add src/widget-platform/InTabsMode.jsx src/widget-platform/__tests__/InTabsMode.test.jsx \
        src/components/content/TabCard.jsx src/components/content/TabCarousel.jsx
git commit -m "feat: InTabsMode — widget injection into TabCard via extraContent prop"
```

---

## Task 8: SidebarMode

**Files:**
- Create: `src/widget-platform/SidebarMode.jsx`
- Create: `src/widget-platform/SidebarMode.css`
- Create: `src/widget-platform/__tests__/SidebarMode.test.jsx`

- [ ] **Step 8.1: Write failing tests**

Create `src/widget-platform/__tests__/SidebarMode.test.jsx`:

```jsx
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
});
```

- [ ] **Step 8.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — `Cannot find module '../SidebarMode'`

- [ ] **Step 8.3: Create src/widget-platform/SidebarMode.css**

```css
.sidebar-mode__toggle {
  position: fixed;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 200;
  background: var(--gl-bg);
  backdrop-filter: blur(var(--gl-blur)) saturate(var(--gl-saturate));
  border: 1px solid var(--gl-border-med);
  border-radius: var(--border-radius-sm);
  padding: 8px 14px;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 8px 8px 16px var(--neu-shadow-dark), -8px -8px 16px var(--neu-shadow-light);
  transition: color 0.2s, border-color 0.2s;
}
.sidebar-mode__toggle:hover {
  color: var(--text-primary);
  border-color: var(--gl-border-med);
}

.sidebar-mode__panel {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  width: 280px;
  background: rgba(20, 20, 28, 0.92);
  backdrop-filter: blur(24px) saturate(180%);
  border-left: 1px solid var(--gl-border-med);
  padding: 20px 16px;
  z-index: 201;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.4);
  animation: sidebar-slide-in 0.25s ease;
}
@keyframes sidebar-slide-in {
  from { transform: translateX(100%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}

.sidebar-mode__panel-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-secondary);
  margin-bottom: 4px;
  padding-left: 8px;
  border-left: 3px solid var(--border-medium);
}

.sidebar-mode__widget {
  background: var(--gl-bg-sec);
  border: 1px solid var(--gl-border);
  border-radius: var(--border-radius-sm);
  padding: 14px;
}
```

- [ ] **Step 8.4: Implement src/widget-platform/SidebarMode.jsx**

```jsx
import React, { useState } from 'react';
import './SidebarMode.css';

export default function SidebarMode({ widgets }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className="sidebar-mode__toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Widgets"
      >
        ⊞ Widgets
      </button>

      {isOpen && (
        <div className="sidebar-mode__panel">
          <div className="sidebar-mode__panel-title">Widgets</div>
          {widgets.map(({ id, name, Component }) => (
            <div key={id} className="sidebar-mode__widget">
              <div className="tab-card__category-title" style={{ marginBottom: 10 }}>
                {name}
              </div>
              <Component />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
```

- [ ] **Step 8.5: Run tests — expect pass**

```bash
npm test
```

Expected: all SidebarMode tests pass.

- [ ] **Step 8.6: Commit**

```bash
git add src/widget-platform/SidebarMode.jsx src/widget-platform/SidebarMode.css \
        src/widget-platform/__tests__/SidebarMode.test.jsx
git commit -m "feat: SidebarMode — sliding widget panel with toggle button"
```

---

## Task 9: TabAsWidgetMode

**Files:**
- Create: `src/widget-platform/TabAsWidgetMode.jsx`
- Create: `src/widget-platform/__tests__/TabAsWidgetMode.test.jsx`

TabAsWidgetMode provides `widgetContent` to TabCard for tabs where `tab.widgetId` is set. The widget renders inside the existing TabCard content area (banner stays, right side = widget).

- [ ] **Step 9.1: Write failing tests**

Create `src/widget-platform/__tests__/TabAsWidgetMode.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TabAsWidgetMode from '../TabAsWidgetMode';

const TodoWidget = () => <div data-testid="todo-widget">Todo</div>;
const mockWidgets = [
  { id: 'todo', name: 'Todo', Component: TodoWidget, storageKey: 'widget_todo', defaultState: {} },
];

describe('TabAsWidgetMode', () => {
  it('returns null when active tab has no widgetId', () => {
    const result = TabAsWidgetMode.getWidgetContent({ id: 'social' }, mockWidgets);
    expect(result).toBeNull();
  });

  it('returns widget component when active tab has widgetId', () => {
    const content = TabAsWidgetMode.getWidgetContent({ id: 'focus', widgetId: 'todo' }, mockWidgets);
    render(<div>{content}</div>);
    expect(screen.getByTestId('todo-widget')).toBeInTheDocument();
  });

  it('returns null if widgetId does not match any registered widget', () => {
    const result = TabAsWidgetMode.getWidgetContent({ id: 'x', widgetId: 'unknown' }, mockWidgets);
    expect(result).toBeNull();
  });
});
```

- [ ] **Step 9.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — module not found.

- [ ] **Step 9.3: Implement src/widget-platform/TabAsWidgetMode.jsx**

```jsx
import React from 'react';

// Provides widget JSX for the TabCard's widgetContent prop.
// Usage: pass the result of getWidgetContent() as widgetContent to TabCarousel.
function getWidgetContent(activeTab, widgets) {
  if (!activeTab?.widgetId) return null;
  const descriptor = widgets.find((w) => w.id === activeTab.widgetId);
  if (!descriptor) return null;
  const { Component } = descriptor;
  return <Component />;
}

// TabAsWidgetMode itself renders nothing — wiring happens in WidgetRuntime / App.jsx.
function TabAsWidgetMode() {
  return null;
}

TabAsWidgetMode.getWidgetContent = getWidgetContent;

export default TabAsWidgetMode;
```

- [ ] **Step 9.4: Run tests — expect pass**

```bash
npm test
```

Expected: all TabAsWidgetMode tests pass.

- [ ] **Step 9.5: Commit**

```bash
git add src/widget-platform/TabAsWidgetMode.jsx src/widget-platform/__tests__/TabAsWidgetMode.test.jsx
git commit -m "feat: TabAsWidgetMode — widget content inside a tab via widgetId"
```

---

## Task 10: DashboardMode

**Files:**
- Create: `src/widget-platform/DashboardMode.jsx`
- Create: `src/widget-platform/DashboardMode.css`
- Create: `src/widget-platform/__tests__/DashboardMode.test.jsx`

DashboardMode renders a responsive grid that replaces the TabCarousel entirely when mode is `dashboard`. Drag-and-drop is deferred — positions are persisted via `layout` in `widgetPlatform`.

- [ ] **Step 10.1: Write failing tests**

Create `src/widget-platform/__tests__/DashboardMode.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import DashboardMode from '../DashboardMode';

const mockWidgets = [
  { id: 'todo', name: 'Todo', Component: () => <div data-testid="todo-widget">Todo</div>, storageKey: 'widget_todo', defaultState: {} },
  { id: 'quote', name: 'Quote', Component: () => <div data-testid="quote-widget">Quote</div>, storageKey: 'widget_quote', defaultState: {} },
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
```

- [ ] **Step 10.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — module not found.

- [ ] **Step 10.3: Create src/widget-platform/DashboardMode.css**

```css
.dashboard-mode {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  width: 100%;
  min-height: 450px;
}

.dashboard-mode__widget {
  background: var(--gl-bg);
  backdrop-filter: blur(var(--gl-blur)) saturate(var(--gl-saturate));
  -webkit-backdrop-filter: blur(var(--gl-blur)) saturate(var(--gl-saturate));
  border: 1px solid var(--gl-border);
  border-radius: var(--border-radius-lg);
  padding: 20px;
  box-shadow:
    8px 8px 16px var(--neu-shadow-dark),
    -8px -8px 16px var(--neu-shadow-light);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dashboard-mode__widget-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-secondary);
  padding-left: 8px;
  border-left: 3px solid var(--border-medium);
  flex-shrink: 0;
}

.dashboard-mode__empty {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 14px;
  min-height: 200px;
}

@media (max-width: 1024px) {
  .dashboard-mode { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 768px) {
  .dashboard-mode { grid-template-columns: 1fr; }
}
```

- [ ] **Step 10.4: Implement src/widget-platform/DashboardMode.jsx**

```jsx
import React from 'react';
import './DashboardMode.css';

export default function DashboardMode({ widgets }) {
  if (widgets.length === 0) {
    return (
      <div className="dashboard-mode">
        <div className="dashboard-mode__empty">No widgets enabled — add some in Settings.</div>
      </div>
    );
  }

  return (
    <div className="dashboard-mode">
      {widgets.map(({ id, name, Component }) => (
        <div key={id} className="dashboard-mode__widget">
          <div className="dashboard-mode__widget-title">{name}</div>
          <Component />
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 10.5: Run tests — expect pass**

```bash
npm test
```

Expected: all DashboardMode tests pass.

- [ ] **Step 10.6: Commit**

```bash
git add src/widget-platform/DashboardMode.jsx src/widget-platform/DashboardMode.css \
        src/widget-platform/__tests__/DashboardMode.test.jsx
git commit -m "feat: DashboardMode — full-width widget grid replacing TabCarousel"
```

---

## Task 11: WidgetRuntime

**Files:**
- Create: `src/widget-platform/WidgetRuntime.jsx`
- Create: `src/widget-platform/__tests__/WidgetRuntime.test.jsx`

WidgetRuntime is the orchestrator — given `widgetPlatform` config it:
- In `intabs` mode: returns `{ extraContent }` for TabCard injection
- In `sidebar` mode: renders `<SidebarMode>`
- In `dashboard` mode: returns `{ dashboardContent }` replacing TabCarousel
- In `tabaswidget` mode: returns `{ widgetContent }` for the active tab

Because modes need to inject content at different levels of the component tree, WidgetRuntime uses the render-prop pattern: it provides hooks/functions rather than rendering directly.

- [ ] **Step 11.1: Write failing tests**

Create `src/widget-platform/__tests__/WidgetRuntime.test.jsx`:

```jsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { _clearRegistry, registerWidget } from '../WidgetRegistry';
import WidgetRuntime from '../WidgetRuntime';

const QuoteWidget = () => <div data-testid="quote-widget">Quote</div>;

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

import { renderHook } from '@testing-library/react';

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

  it('returns null extraContent when no widgets enabled', () => {
    const { result } = renderHook(() =>
      WidgetRuntime.useRuntime({ mode: 'intabs', enabled: [], layout: {} }, {}, null, () => {})
    );
    expect(result.current.extraContent).toBeNull();
  });
});
```

- [ ] **Step 11.2: Run tests — expect failure**

```bash
npm test
```

Expected: FAIL — module not found.

- [ ] **Step 11.3: Implement src/widget-platform/WidgetRuntime.jsx**

```jsx
import React from 'react';
import { getEnabledWidgets } from './WidgetRegistry';
import { getInTabsContent } from './InTabsMode';
import SidebarMode from './SidebarMode';
import DashboardMode from './DashboardMode';
import TabAsWidgetMode from './TabAsWidgetMode';

function useRuntime(widgetPlatform, config, activeTab, onTabChange) {
  const { mode = 'intabs', enabled = [], layout = {} } = widgetPlatform;
  const widgets = getEnabledWidgets(enabled);

  const result = {
    sidebarElement: null,
    extraContent: null,
    dashboardContent: null,
    widgetContent: null,
  };

  if (widgets.length === 0) return result;

  switch (mode) {
    case 'sidebar':
      result.sidebarElement = (
        <SidebarMode
          widgets={widgets}
          config={config}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      );
      break;

    case 'intabs':
      result.extraContent = getInTabsContent(widgets);
      break;

    case 'dashboard':
      result.dashboardContent = (
        <DashboardMode
          widgets={widgets}
          layout={layout}
          config={config}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      );
      break;

    case 'tabaswidget':
      result.widgetContent = TabAsWidgetMode.getWidgetContent(activeTab, widgets);
      break;

    default:
      break;
  }

  return result;
}

// WidgetRuntime is used as a hooks-only module — no JSX rendered at top level.
const WidgetRuntime = { useRuntime };
export default WidgetRuntime;
```

- [ ] **Step 11.4: Run tests — expect pass**

```bash
npm test
```

Expected: all WidgetRuntime tests pass.

- [ ] **Step 11.5: Commit**

```bash
git add src/widget-platform/WidgetRuntime.jsx src/widget-platform/__tests__/WidgetRuntime.test.jsx
git commit -m "feat: WidgetRuntime — orchestrates all 4 widget placement modes"
```

---

## Task 12: Wire WidgetRuntime into App.jsx

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/config/ConfigModal.jsx`

- [ ] **Step 12.1: Read existing App.jsx and ConfigModal.jsx**

Read both files in full before making changes.

- [ ] **Step 12.2: Modify App.jsx**

Add imports at the top of `src/App.jsx` (after existing imports):

```jsx
import useWidgetPlatform from './hooks/useWidgetPlatform';
import WidgetRuntime from './widget-platform/WidgetRuntime';
```

Inside `AppInner`, after the existing hooks, add:

```jsx
const { widgetPlatform, updateWidgetPlatform } = useWidgetPlatform();

const { sidebarElement, extraContent, dashboardContent, widgetContent } =
  WidgetRuntime.useRuntime(widgetPlatform, config, activeTab, changeTab);
```

Pass `extraContent` and `widgetContent` to the `TabCarousel` LayoutItem:

```jsx
<LayoutItem
  label="Tab Carousel"
  item={getItem('tabCarousel')}
  onChange={(ch) => updateItem('tabCarousel', ch)}
  onReset={() => resetItem('tabCarousel')}
  isEditMode={isEditMode}
  wrapperRef={wrapperRef}
>
  <div className="app__tab-container">
    {dashboardContent || (
      <TabCarousel
        tabs={config.tabs}
        activeTab={activeTab}
        onTabChange={(tab) => {
          const visibleTabs = config.tabs.filter(t => !t.hidden);
          const currIdx = visibleTabs.findIndex(t => t.id === activeTab?.id);
          const nextIdx = visibleTabs.findIndex(t => t.id === tab.id);
          navigateTo(tab, nextIdx >= currIdx ? 'next' : 'prev');
        }}
        animation={config.interface?.tabAnimation || 'slide'}
        direction={tabDir}
        extraContent={extraContent}
        widgetContent={widgetContent}
      />
    )}
  </div>
</LayoutItem>
```

Add `{sidebarElement}` just before the closing `</div>` of the outer `.app` div (after `<ConfigModal>`):

```jsx
      {sidebarElement}
    </div>
  );
```

Pass `widgetPlatform` and `updateWidgetPlatform` to `ConfigModal`:

```jsx
<ConfigModal
  isOpen={isConfigOpen}
  onClose={() => setIsConfigOpen(false)}
  config={config}
  onSave={(newConfig) => {
    updateConfig(newConfig);
    setIsConfigOpen(false);
  }}
  onReset={resetToDefault}
  widgetPlatform={widgetPlatform}
  onSaveWidgetPlatform={updateWidgetPlatform}
/>
```

- [ ] **Step 12.3: Add Widget Platform section to ConfigModal**

Read `src/config/ConfigModal.jsx`. Add a "Widgets" tab to the settings modal.

At the top of ConfigModal, add the widget platform props:

```jsx
const ConfigModal = ({ isOpen, onClose, config, onSave, onReset, widgetPlatform, onSaveWidgetPlatform }) => {
```

Add a "Widgets" section to the modal tabs list (find where tabs like "General", "Appearance" etc. are defined and add):

```jsx
{ id: 'widgets', label: t('settings.widgets.title') || 'Widgets' }
```

Add the Widgets panel content (find the section where tab panels are rendered):

```jsx
{activeSection === 'widgets' && (
  <div className="config-section">
    <h3 className="config-section__title">
      {t('settings.widgets.modeTitle') || 'Widget Placement Mode'}
    </h3>
    <div className="config-row">
      <label className="config-label">
        {t('settings.widgets.mode') || 'Mode'}
      </label>
      <select
        className="config-select"
        value={widgetPlatform?.mode || 'intabs'}
        onChange={(e) =>
          onSaveWidgetPlatform?.({ mode: e.target.value })
        }
      >
        <option value="intabs">Inside Tabs</option>
        <option value="sidebar">Sidebar Panel</option>
        <option value="dashboard">Dashboard Grid</option>
        <option value="tabaswidget">Tab as Widget</option>
      </select>
    </div>
  </div>
)}
```

- [ ] **Step 12.4: Verify the app builds without errors**

```bash
npm run build
```

Expected: build completes with no errors.

- [ ] **Step 12.5: Start dev server and smoke test manually**

```bash
npm run dev
```

Open http://localhost:5173. Verify:
- Page loads normally (no console errors)
- Settings modal opens (Ctrl+,) and shows "Widgets" section
- Switching mode does not break anything (no widgets enabled yet — all modes return null/empty)

- [ ] **Step 12.6: Run all tests**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 12.7: Commit**

```bash
git add src/App.jsx src/config/ConfigModal.jsx
git commit -m "feat: wire WidgetRuntime into App.jsx + add Widgets section to ConfigModal"
```

---

## Self-Review

Checked against spec (`docs/superpowers/specs/2026-06-02-browser-extension-features-design.md`):

| Spec requirement | Task |
|-----------------|------|
| manifest.json MV3, Chrome + Firefox | Task 2 |
| browser.storage.sync shim | Task 3 |
| Widget platform mode (intabs/sidebar/dashboard/tabaswidget) | Tasks 4, 11, 12 |
| WidgetRegistry (register/get/getEnabled) | Task 5 |
| Per-widget storage (useWidgetStorage) | Task 6 |
| InTabsMode — inject as categories | Task 7 |
| SidebarMode — sliding panel | Task 8 |
| TabAsWidgetMode — widget inside tab | Task 9 |
| DashboardMode — grid | Task 10 |
| WidgetRuntime — orchestrator | Task 11 |
| App.jsx + ConfigModal integration | Task 12 |
| Vitest testing setup | Task 1 |

**Type consistency check:**
- `useRuntime()` in Task 11 returns `{ sidebarElement, extraContent, dashboardContent, widgetContent }` — used exactly this way in Task 12 ✓
- `getInTabsContent(widgets)` defined in Task 7, called in Task 11 ✓
- `TabAsWidgetMode.getWidgetContent(activeTab, widgets)` defined in Task 9, called in Task 11 ✓
- `getEnabledWidgets(enabled)` defined in Task 5, called in Task 11 ✓
- `extraContent` prop added to TabCard in Task 7, passed from App.jsx in Task 12 ✓
- `widgetContent` prop added to TabCard in Task 7, passed in Task 12 ✓

**Not in this plan (Plans 2–4):**
- Actual widget implementations (Todo, Notes, Pomodoro, etc.)
- Theme presets
- Export/Import
- Onboarding wizard
- Migration from userconfig.js (current useConfig.js + localStorage approach is kept; extensionStorage is additive for widget data only)
