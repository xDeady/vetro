# Browser Extension — Feature Expansion Design

**Date:** 2026-06-02
**Status:** Approved

## Overview

Расширить glassmorphic-startpage до полноценного браузерного расширения (Chrome + Firefox) путём добавления расширяемой платформы виджетов поверх существующего UI. Существующий стек (React 19 + Vite, TabCarousel, SearchBar, StatusBar, i18n, glassmorphism CSS) остаётся нетронутым — новый код добавляется слоями.

---

## Target Audience

Три аудитории одновременно:
- **Технари / разработчики** — конфигурация через JSON, плотность информации, ссылки на dev-инструменты
- **Широкая аудитория** — красивый UI "из коробки", онбординг-мастер, готовые темы
- **Продуктивные пользователи** — todo, заметки, pomodoro, RSS, календарь

---

## Architecture — 4-Layer System

```
Слой 1: Browser Extension Shell
  manifest.json (MV3) · newtab override · browser.storage.sync · permissions

Слой 2: Widget Registry & Runtime
  WidgetRegistry · 4 placement modes · lifecycle · per-widget storage

Слой 3: Widget Catalog (12 новых)
  Todo · Notes · Pomodoro · Countdown · Calendar
  Bookmarks · Top Sites · History
  RSS · Crypto · Quote of Day
  Themes · Export/Import · Onboarding

Слой 4: Существующий UI (без изменений)
  SearchBar · TabCarousel · StatusBar · ConfigModal · i18n · GlassEffect
```

### Key Principles

- Каждый виджет — независимый модуль со своим состоянием и ConfigPanel
- Виджеты не знают друг о друге — взаимодействие только через WidgetRegistry
- Данные в `browser.storage.sync` — синхронизация между устройствами
- Существующий `userconfig.js` мигрирует в storage при первом запуске
- MV3-совместимость: работает в Chrome и Firefox через WebExtensions API

---

## Widget Interface Contract

Каждый виджет экспортирует один объект:

```js
export default {
  id: 'todo',                          // уникальный ключ
  name: 'Todo List',                   // отображаемое имя
  icon: 'CheckSquare',                 // lucide-react icon
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 2, h: 3 },        // для dashboard-режима (grid units)
  Component: TodoWidget,               // React-компонент виджета
  ConfigPanel: TodoConfig,             // панель настроек (опционально)
  storageKey: 'widget_todo',           // ключ в browser.storage
  defaultState: { tasks: [] },         // начальное состояние
}
```

---

## 4 Widget Placement Modes

Пользователь выбирает режим в настройках — виджеты адаптируются автоматически.

### A — Dashboard (Модульный дашборд)
- Виджеты заменяют TabCarousel на странице
- Свободное перетаскивание и изменение размера (drag-and-drop)
- Grid-система (columns × rows)
- Для пользователей, которым нужен полный контроль над макетом

### B — Sidebar (Боковая панель)
- Выдвижная панель справа поверх существующего UI
- Основной контент (TabCarousel) не затронут
- Кнопка-переключатель в углу страницы
- Для тех, кто не хочет менять привычный вид

### C — InTabs (Внутри вкладок)
- Виджеты инжектируются как дополнительные "категории" внутри TabCard
- Используют те же CSS-классы: `.category`, `.category-title`, `.widget-card`
- Органично вписываются рядом с существующими ссылками
- Минимальное изменение существующего UI

### D — Tab-as-Widget (Вкладки-виджеты)
- Пользователь создаёт вкладку и выбирает виджет как её содержимое
- Вкладка отображается в StatusBar наравне с обычными вкладками
- TabCard banner сохраняется, правый контент = виджет
- Для пользователей, которые хотят отдельные вкладки для задач/фокуса

---

## Widget Catalog

### Продуктивность

| Виджет | Описание | Хранилище |
|--------|----------|-----------|
| 📝 Todo List | Задачи с приоритетами, дедлайнами, drag-and-drop. | `widget_todo` |
| 🗒 Sticky Notes | Несколько заметок с Markdown и цветовой маркировкой. | `widget_notes` |
| 🍅 Pomodoro Timer | 25/5 циклы, уведомления браузера, счётчик за день. | `widget_pomodoro` |
| ⏳ Countdown | Обратный отсчёт до событий, несколько таймеров. | `widget_countdown` |
| 📅 Calendar | Мини-календарь, события, опциональная интеграция Google Calendar. | `widget_calendar` |

### Интеграция с браузером

| Виджет | API | Описание |
|--------|-----|----------|
| 🔖 Bookmarks | `browser.bookmarks` | Дерево закладок с поиском прямо на стартовой. |
| 🌐 Top Sites | `browser.topSites` | Самые посещаемые сайты с favicons. |
| 📜 History | `browser.history` | Последние страницы с поиском по истории. |

### Информационные

| Виджет | API | Описание |
|--------|-----|----------|
| 📰 RSS Feed | Пользовательские URL | Несколько лент, карточки, кеширование. |
| 💱 Crypto/Stocks | CoinGecko (бесплатно) | Тикеры монет/акций, цена и изменение за 24ч. |
| 💬 Quote of Day | Офлайн-пул 500+ | Категории: мотивация, философия, tech. |

### Система и UX

| Виджет | Описание |
|--------|----------|
| 🎨 Theme Presets | 5–8 тем: Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula. Выбор шрифта из Google Fonts. Галерея встроенных фонов. |
| 📤 Export / Import | Полный конфиг в JSON. Импорт перетаскиванием файла или вставкой JSON. Шаринг тем. |
| 🚀 Onboarding | Мастер настройки при первом запуске: выбор темы, виджетов, режима размещения, импорт конфига. |

---

## Storage Schema (`browser.storage.sync`)

```js
{
  // Существующий конфиг (мигрирует из userconfig.js)
  config: { /* tabs, search, weather, clock, fastlink, interface, layout */ },

  // Настройки Widget Platform
  widgetPlatform: {
    mode: 'dashboard' | 'sidebar' | 'intabs' | 'tabaswidget',
    enabled: ['todo', 'pomodoro', 'rss', 'bookmarks'],
    layout: { /* позиции/размеры для dashboard-режима */ },
  },

  // Данные каждого виджета — отдельный ключ
  widget_todo:      { tasks: [] },
  widget_notes:     { notes: [] },
  widget_pomodoro:  { sessions: 0, workMin: 25, breakMin: 5 },
  widget_countdown: { events: [] },
  widget_calendar:  { events: [] },
  widget_crypto:    { tickers: ['BTC', 'ETH'] },
  widget_rss:       { feeds: [] },
  widget_quote:     { category: 'motivation' },
}
```

---

## File Structure

```
public/
  manifest.json                  ← MV3, Chrome + Firefox (browser_specific_settings)

src/
  widgets/
    todo/
      index.js                   ← widget descriptor
      TodoWidget.jsx
      TodoConfig.jsx
    notes/       index.js · NotesWidget.jsx
    pomodoro/    index.js · PomodoroWidget.jsx
    countdown/   index.js · CountdownWidget.jsx
    calendar/    index.js · CalendarWidget.jsx
    bookmarks/   index.js · BookmarksWidget.jsx
    topsites/    index.js · TopSitesWidget.jsx
    history/     index.js · HistoryWidget.jsx
    rss/         index.js · RSSWidget.jsx
    crypto/      index.js · CryptoWidget.jsx
    quote/       index.js · QuoteWidget.jsx

  widget-platform/
    WidgetRegistry.js             ← регистрирует все виджеты
    WidgetRuntime.jsx             ← рендерит виджеты в нужном режиме
    DashboardMode.jsx             ← drag-and-drop grid
    SidebarMode.jsx               ← выдвижная панель
    InTabsMode.jsx                ← инжекция в TabCard как категории
    TabAsWidgetMode.jsx           ← вкладки-виджеты
    useWidgetStorage.js           ← хук: browser.storage per-widget

  hooks/
    useBrowserStorage.js          ← замена useConfig, читает browser.storage
                                    с fallback на userconfig.js при первом запуске

  config/
    onboarding/
      OnboardingWizard.jsx        ← первый запуск
      ThemePicker.jsx
      WidgetPicker.jsx
    themes/
      presets.js                  ← Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula
    ExportImport.jsx              ← export/import всего конфига

  (существующие файлы не меняются)
```

---

## manifest.json (MV3 — Chrome + Firefox)

```json
{
  "manifest_version": 3,
  "name": "Glassmorphic Startpage",
  "version": "2.0.0",
  "chrome_url_overrides": { "newtab": "index.html" },
  "browser_specific_settings": {
    "gecko": { "id": "glassmorphic@startpage", "strict_min_version": "109.0" }
  },
  "permissions": [
    "storage", "topSites", "bookmarks", "history", "notifications"
  ],
  "icons": { "48": "favicon.svg", "128": "favicon.svg" }
}
```

---

## Visual Style Contract

Все виджеты обязаны использовать существующие CSS-переменные проекта:

- **Фон:** `var(--gl-bg)` / `var(--gl-bg-sec)` + `backdrop-filter: blur(var(--gl-blur))`
- **Границы:** `var(--gl-border)` / `var(--gl-border-med)`
- **Тени:** `8px 8px 16px var(--neu-shadow-dark), -8px -8px 16px var(--neu-shadow-light)`
- **Border-radius:** `var(--border-radius-lg)` (24px) / `var(--border-radius-md)` (16px)
- **Заголовки категорий:** `border-left: 3px solid` + `text-transform: uppercase; letter-spacing: 1px`
- **Акцентные цвета:** `--flavour-1..6` из переменных, цвет берётся из `tab.flavour`
- Запрещено: inline-стили с хардкодом цветов, сторонние CSS-фреймворки

---

## Migration Strategy

При первом запуске расширения `useBrowserStorage.js`:
1. Читает `userconfig.js` (default import)
2. Записывает его в `browser.storage.sync` как `config`
3. Инициализирует `widgetPlatform` с режимом `intabs` и пустым списком виджетов
4. Показывает OnboardingWizard

При последующих запусках — читает только из `browser.storage.sync`.

---

## Error Handling

- Виджеты с внешними API (RSS, Crypto, Weather) показывают skeleton-заглушку при ошибке сети
- `browser.storage.sync` имеет лимит 100KB — крупные данные (история RSS) хранятся в `browser.storage.local`
- Разрешения (bookmarks, history) запрашиваются лениво при первом использовании виджета, не при установке

---

## Out of Scope

- Синхронизация через собственный сервер (используем только browser.storage)
- Магазин тем (только встроенные пресеты)
- Мобильная версия
- Safari
