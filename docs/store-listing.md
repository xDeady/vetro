# Публикация в Chrome Web Store и addons.mozilla.org

## Сборка пакета

```bash
npm run package
```

Создаёт `release/glassmorphic-startpage-<version>.zip` — манифест в корне архива,
подходит для обоих сторов. Перед каждой новой загрузкой увеличивайте `version`
в `public/manifest.json`.

## Общие материалы

| Ассет | Где взять |
|---|---|
| Иконка 512×512 | `docs/store-assets/icon-512.png` |
| Скриншоты 1280×800 (7 шт.) | `docs/store-assets/screenshots/` — переснять: `node scripts/screenshots.mjs` (нужен запущенный `npm run dev`) |
| Политика конфиденциальности | `PRIVACY.md` — опубликуйте (GitHub Pages / raw-ссылка на репозиторий) и укажите URL в форме |

## Тексты листинга

**Название:** Vetro

> В мастере первой подачи AMO поля тегов нет: метки (до 10 шт. из готового списка AMO)
> задаются после создания листинга в классическом Developer Hub → **Edit Listing →
> Additional Details → Tags**. Подходящие метки из существующих в AMO: `search`,
> `dark mode`, `privacy`, `social media`, `youtube`, `reddit`, `twitch`, `google`,
> `translate`. Меток `new tab`, `widgets`, `rss` в списке AMO нет — эти запросы
> закрываются названием, сводкой и описанием ниже. В Chrome Web Store тегов нет.

**Ссылки для формы AMO:**
- Сайт поддержки: `https://github.com/xDeady/vetro/issues`
- Исходный код / Homepage: `https://github.com/xDeady/vetro`
- Политика конфиденциальности: `https://github.com/xDeady/vetro/blob/master/PRIVACY.md`
- Telegram: `https://t.me/+kOzXq43-AXw4Mzdi`
- Boosty: `https://boosty.to/xdeady`

**Сводка AMO (EN, 228/250 символов):**
Glassmorphism new tab dashboard with 11 widgets (todo, notes, pomodoro, calendar, RSS, bookmarks, history, top sites, crypto, quotes), 4 layouts, pinned panel, themes, GIF backgrounds, search, weather & 10 languages. 100% local.

**Сводка AMO (RU, 234/250 символов):**
Стартовая страница в стиле glassmorphism: 11 виджетов (задачи, заметки, помодоро, календарь, RSS, закладки, история, топ сайтов, крипто, цитаты), 4 режима, закрепление на панели, темы, GIF-фоны, поиск, погода, 10 языков. Всё локально.

**Краткое описание Chrome Web Store (EN, ≤132 символов):**
Glassmorphism new tab with 11 widgets: todo, notes, pomodoro, calendar, RSS, bookmarks, history, crypto, quotes. Themes & GIFs.

**Краткое описание Chrome Web Store (RU, ≤132 символов):**
Новая вкладка с 11 виджетами: задачи, заметки, помодоро, календарь, RSS, закладки, история, крипто, цитаты. Темы и GIF.

**Полное описание (EN):**
> Turn every new tab into a beautiful glassmorphism start page and personal dashboard. Organize links, track tasks, read RSS feeds and keep your favorite tools one keystroke away — with no accounts, no tracking, and all data stored locally in your browser.
>
> **Tabs & Navigation**
> • Custom tabs with link categories, accent colors and individual GIF/image banners
> • 8 switch animations (swipe, vortex, fade, zoom, 3D cube, depth, flip, vertical slide)
> • Fast keyboard (1–9, Alt+1–9) and mouse-wheel navigation
> • Hidden tabs with a private reveal shortcut (Alt+H) and quick access (Alt+1–9)
>
> **11 Built-in Widgets**
> • Todo List — tasks with low/medium/high priorities and one-click cleanup
> • Sticky Notes — colored notes with Markdown formatting (bold, italic, code)
> • Pomodoro — customizable focus/break timer, desktop notifications, daily session counter
> • Countdown — days remaining until your important events
> • Calendar — month view with per-day events
> • Bookmarks — searchable browser bookmarks with folder paths
> • Top Sites — your most frequently visited sites
> • History — searchable browser history with timestamps
> • RSS Feed — multi-feed RSS/Atom reader with a combined timeline and 30-minute cache
> • Crypto Tickers — live coin prices and 24h change via CoinGecko
> • Quote of the Day — offline quotes in English and Russian by category (motivation, philosophy, tech)
>
> **Flexible Widget Placement**
> • Inside tabs: launcher tiles at the bottom of each tab open widgets in an overlay
> • Sidebar: slide-out panel available on any tab
> • Dashboard: dedicated tab with a resizable grid of all widgets
> • Widget tabs: turn any link tab into a full-page widget
> • Pinned panel: pin any widgets directly under the tab carousel on the main screen
>
> **Appearance & Layout**
> • 5 theme presets: Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula
> • 6 fonts (Roboto, Nunito, Inter, Open Sans, JetBrains Mono, Fira Code)
> • Adjustable glass effect — from frosted glass to liquid glass
> • Drag-and-drop layout editor: move, resize and scale every block
> • Bundled animated GIF backgrounds plus support for your own images and URLs
>
> **Search, Clock & Weather**
> • Multi-engine search bar with shortcuts (!g, !y, !r, !w) and custom engines
> • Clock in 24h, 12h or seconds format with a custom accent color
> • Weather widget using your own OpenWeatherMap API key (°C/°F)
> • Customizable quick-link button in the status bar
>
> **Data & Languages**
> • 10 interface languages: English, Русский, 中文, Español, العربية, Português, हिन्दी, 日本語, Deutsch, Français — plus custom JSON translation upload
> • First-run onboarding wizard
> • Full JSON export/import of settings and widget data, plus one-click reset
>
> **Privacy First**
> Everything stays on your device (localStorage + browser.storage). No accounts, no analytics, no remote code. Optional permissions (bookmarks, history, notifications, site access for RSS feeds you add) are requested only when you use the corresponding feature.

**Полное описание (RU):**
> Превратите каждую новую вкладку в красивую стартовую страницу и личный дашборд в стиле glassmorphism. Храните ссылки, следите за задачами, читайте RSS и открывайте любимые инструменты одним нажатием — без аккаунтов, без слежки, все данные хранятся локально в вашем браузере.
>
> **Вкладки и навигация**
> • Свои вкладки с категориями ссылок, цветом акцента и индивидуальным GIF/изображением
> • 8 анимаций переключения (свайп, воронка, затухание, зум, 3D-куб, глубина, переворот, вертикальный слайд)
> • Быстрое переключение клавишами (1–9, Alt+1–9) и колесом мыши
> • Скрытые вкладки с приватным показом (Alt+H) и переходом по Alt+1–9
>
> **11 встроенных виджетов**
> • Список задач — приоритеты (низкий/средний/высокий) и очистка выполненных
> • Заметки — цветные стикеры с поддержкой Markdown (жирный, курсив, код)
> • Помодоро — настраиваемый таймер фокуса и перерыва, уведомления, счётчик сессий за день
> • Обратный отсчёт — дни до важных событий
> • Календарь — месяц с событиями на каждый день
> • Закладки — поиск по закладкам браузера с путями папок
> • Топ сайтов — часто посещаемые страницы
> • История — поиск по истории браузера с датой и временем
> • RSS-лента — несколько RSS/Atom-лент в единой ленте новостей с кэшированием
> • Крипто-тикеры — актуальные цены монет и изменение за 24 часа (CoinGecko)
> • Цитата дня — офлайн-цитаты на русском и английском по категориям (мотивация, философия, технологии)
>
> **Гибкое размещение виджетов**
> • Внутри вкладок: плитки внизу вкладки открывают виджет поверх ссылок
> • Боковая панель: выдвижная панель на любой вкладке
> • Дашборд: отдельная вкладка с сеткой всех виджетов
> • Вкладка-виджет: превратите любую вкладку в полноэкранный виджет
> • Закрепление: выносите любые виджеты прямо на главную панель под вкладки
>
> **Оформление и макет**
> • 5 тем: Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula
> • 6 шрифтов (Roboto, Nunito, Inter, Open Sans, JetBrains Mono, Fira Code)
> • Регулируемый эффект стекла — от матового до жидкого
> • Редактор макета: перетаскивание, изменение ширины и масштаба блоков
> • Встроенные анимированные GIF-фоны + свои изображения и ссылки
>
> **Поиск, часы и погода**
> • Поиск с префиксами движков (!g, !y, !r, !w) и своими поисковиками
> • Часы в формате 24ч, 12ч или с секундами, настраиваемый цвет иконки
> • Погода через ваш собственный ключ OpenWeatherMap (°C/°F)
> • Настраиваемая кнопка быстрой ссылки в статус-баре
>
> **Данные и языки**
> • 10 языков интерфейса: English, Русский, 中文, Español, العربية, Português, हिन्दी, 日本語, Deutsch, Français — плюс загрузка своего перевода из JSON
> • Мастер настройки при первом запуске
> • Полный экспорт и импорт настроек и данных виджетов в JSON, сброс в один клик
>
> **Приватность прежде всего**
> Всё хранится на вашем устройстве (localStorage + browser.storage). Без аккаунтов, аналитики и удалённого кода. Необязательные разрешения (закладки, история, уведомления, доступ к сайтам добавленных вами RSS-лент) запрашиваются только при использовании соответствующей функции.

**Категория:** Продуктивность / Productivity (или Personalization)

## Обоснования разрешений (форма ревью Chrome)

| Разрешение | Обоснование |
|---|---|
| `storage` | Хранение настроек страницы и данных виджетов (задачи, заметки и т.д.) |
| `topSites` | Виджет «Топ сайтов» показывает часто посещаемые сайты пользователя |
| `bookmarks` (optional) | Виджет «Закладки» — запрашивается при первом включении виджета |
| `history` (optional) | Виджет «История» — запрашивается при первом включении виджета |
| `notifications` (optional) | Уведомления о завершении сессии Pomodoro |
| `<all_urls>` (optional host) | Загрузка RSS-лент, URL которых пользователь добавляет сам; доступ запрашивается по одному origin при добавлении ленты |
| Remote code | Не используется; весь код в пакете. Внешние запросы: openweathermap.org (по ключу пользователя), coingecko.com, пользовательские RSS, fonts.googleapis.com |

## Chrome Web Store

1. Регистрация разработчика: https://chrome.google.com/webstore/devconsole ($5 однократно).
2. New item → загрузить `release/vetro-2.1.0.zip`.
3. Заполнить Store listing (тексты выше), загрузить иконку 512 и скриншоты.
4. Privacy practices: указать URL политики (PRIVACY.md), отметить «не собирает данные», дать обоснования разрешений из таблицы.
5. Publish. Первое ревью обычно 1–7 дней (широкие host-права могут продлить).

Примечание: ключ `browser_specific_settings` в манифесте — Firefox-специфичный,
Chrome выводит о нём безобидное предупреждение, на ревью это не влияет.

## Mozilla Add-ons (AMO)

1. Аккаунт: https://addons.mozilla.org/developers/
2. Submit a New Add-on → загрузить тот же zip.
3. AMO может попросить исходники для ревью, если сборка минифицирована:
   приложите ссылку на репозиторий и команду сборки (`npm ci && npm run build`).
4. Категория: New Tab; заполнить описание (тексты выше).
5. `data_collection_permissions: none` уже объявлено в манифесте (обязательное
   требование AMO для новых дополнений).
6. После ревью AMO подпишет дополнение; для публикации выберите "On this site".

## Локальная проверка перед отправкой

```bash
npm run package
# Chrome: chrome://extensions → Developer mode → Load unpacked → dist/
# Firefox: about:debugging → This Firefox → Load Temporary Add-on → release/*.zip
```
