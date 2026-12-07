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

**Название:** Glassmorphic Startpage

**Краткое описание (EN):**
A glassmorphism new tab page with widgets: todo, notes, pomodoro, calendar, RSS, bookmarks, history, crypto tickers and quotes. Themes, layouts, 10 languages.

**Краткое описание (RU):**
Стартовая страница в стиле glassmorphism с виджетами: задачи, заметки, помодоро, календарь, RSS, закладки, история, крипто-тикеры и цитаты. Темы, макеты, 10 языков.

**Полное описание (EN):**
> Turn every new tab into a beautiful glassmorphism dashboard.
>
> • Tabs with link categories, 8 switch animations, keyboard & wheel navigation
> • 11 widgets: Todo, Markdown notes, Pomodoro, Countdown, Calendar, Bookmarks, Top Sites, History, RSS, Crypto prices, Quote of the day
> • 4 widget placements: inside tabs, sidebar, dashboard tab, widget tabs — plus pinning widgets to the main panel
> • 5 theme presets (Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula) and font selection
> • Drag-and-drop layout editor, custom backgrounds (GIF/images)
> • Search with engine shortcuts (!g, !y, !r, !w), weather, clock
> • Hidden tabs with a private reveal shortcut, export/import of all data
> • 10 interface languages + custom translation upload
>
> All data stays in your browser. No accounts, no tracking.

**Полное описание (RU):**
> Превратите каждую новую вкладку в красивый дашборд в стиле glassmorphism.
>
> • Вкладки с категориями ссылок, 8 анимаций, навигация клавиатурой и колесом мыши
> • 11 виджетов: задачи, заметки (Markdown), помодоро, обратный отсчёт, календарь, закладки, топ сайтов, история, RSS, крипто-цены, цитата дня
> • 4 режима размещения виджетов + закрепление на главной панели
> • 5 тем (Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula) и выбор шрифта
> • Редактор макета с перетаскиванием, свои фоны (GIF/изображения)
> • Поиск с префиксами (!g, !y, !r, !w), погода, часы
> • Скрытые вкладки с приватной комбинацией, экспорт/импорт всех данных
> • 10 языков интерфейса + загрузка собственного перевода
>
> Все данные остаются в вашем браузере. Без аккаунтов и слежки.

**Категория:** Продуктивность / Productivity (или Personalization)
**Ключевые слова:** startpage, new tab, стартовая страница, виджеты, widgets, glassmorphism, dashboard, pomodoro, rss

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
2. New item → загрузить `release/glassmorphic-startpage-2.0.0.zip`.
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
