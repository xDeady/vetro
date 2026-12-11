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

> На AMO и в Chrome Web Store нет отдельного поля «теги»: поиск индексирует название,
> краткую сводку и полное описание. Поэтому ключевые слова вписаны естественным текстом
> и строкой Keywords в конце описания.

**Ссылки для формы AMO:**
- Сайт поддержки: `https://github.com/xDeady/vetro/issues`
- Исходный код / Homepage: `https://github.com/xDeady/vetro`
- Политика конфиденциальности: `https://github.com/xDeady/vetro/blob/master/PRIVACY.md`
- Telegram: `https://t.me/+kOzXq43-AXw4Mzdi`
- Boosty: `https://boosty.to/xdeady`

**Краткое описание (EN):**
A glassmorphism new tab page with widgets: todo, notes, pomodoro, calendar, RSS, bookmarks, history, crypto tickers and quotes. Themes, layouts, 10 languages.

**Краткое описание (RU):**
Стартовая страница в стиле glassmorphism с виджетами: задачи, заметки, помодоро, календарь, RSS, закладки, история, крипто-тикеры и цитаты. Темы, макеты, 10 языков.

**Полное описание (EN):**
> Turn every new tab into a beautiful glassmorphism start page and personal dashboard — all data stays in your browser, no accounts, no tracking.
>
> **Features**
> • Tabs with link categories, 8 switch animations, keyboard (1–9) and mouse-wheel navigation
> • 11 widgets: Todo list, Markdown notes, Pomodoro timer, Countdown, Calendar, Bookmarks, Top Sites, Browser History, RSS reader, Crypto prices, Quote of the day
> • 4 widget placements: inside tabs, sidebar, dashboard tab, widget tabs — plus pinning widgets to the main panel
> • 5 theme presets (Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula) and font selection
> • Drag-and-drop layout editor, bundled animated GIF backgrounds + custom images
> • Search with engine shortcuts (!g, !y, !r, !w), weather (your own OpenWeatherMap key), clock
> • Hidden tabs with a private reveal shortcut, full export/import of settings and widget data
> • 10 interface languages + custom translation upload
>
> Optional permissions (bookmarks, history, notifications, site access for RSS feeds you add) are requested only when you use the corresponding widget.
>
> Keywords: new tab, startpage, start page, dashboard, glassmorphism, widgets, todo, notes, pomodoro, rss reader, bookmarks, history, top sites, crypto tracker, quotes, custom background, dark theme, productivity.

**Полное описание (RU):**
> Превратите каждую новую вкладку в красивую стартовую страницу и личный дашборд в стиле glassmorphism. Все данные остаются в вашем браузере — без аккаунтов и слежки.
>
> **Возможности**
> • Вкладки с категориями ссылок, 8 анимаций переключения, навигация клавишами 1–9 и колесом мыши
> • 11 виджетов: список задач, заметки (Markdown), таймер Pomodoro, обратный отсчёт, календарь, закладки, часто посещаемые сайты, история браузера, RSS-ридер, курсы криптовалют, цитата дня
> • 4 режима размещения виджетов: внутри вкладок, боковая панель, вкладка-дашборд, вкладка-виджет — плюс закрепление виджетов на главной панели
> • 5 тем оформления (Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula) и выбор шрифта
> • Редактор макета с перетаскиванием, встроенные анимированные GIF-фоны и свои изображения
> • Поиск с префиксами (!g, !y, !r, !w), погода (со своим ключом OpenWeatherMap), часы
> • Скрытые вкладки с приватной комбинацией, экспорт и импорт всех настроек и данных виджетов
> • 10 языков интерфейса + загрузка собственного перевода
>
> Необязательные разрешения (закладки, история, уведомления, доступ к сайтам добавленных вами RSS-лент) запрашиваются только при использовании соответствующего виджета.
>
> Ключевые слова: новая вкладка, стартовая страница, дашборд, стеклянный интерфейс, glassmorphism, виджеты, задачи, заметки, помодоро, rss, закладки, история, топ сайтов, крипто, цитаты, анимированный фон, тёмная тема.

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
