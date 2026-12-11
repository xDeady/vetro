# Privacy Policy — Vetro

**Last updated: 2026-12-11**

## English

Vetro ("the extension") does **not collect, transmit, or sell any user data**.

- All settings, tabs, and widget data (tasks, notes, events, feeds) are stored **locally** — in `localStorage` and the browser's `storage.sync`/`storage.local` APIs. Sync, if enabled, is performed by your browser vendor (Google/Mozilla) under their own privacy policies; the developer has no access to it.
- Default animated backgrounds are bundled inside the extension package and load offline without any external requests. Custom background URLs are fetched only if you set them yourself.
- The extension makes network requests only to:
  - **api.openweathermap.org** — only if you enable weather and provide your own API key; sends the city name you configured.
  - **api.coingecko.com** — only if you enable the Crypto widget; sends no personal data.
  - **RSS feed URLs you add yourself** — only when the RSS widget is enabled.
  - **fonts.googleapis.com** — to load the UI font you selected.
- Optional permissions (bookmarks, history, notifications, site access for RSS) are requested at runtime, used solely to render the corresponding widgets, and the data never leaves your browser.
- No analytics, no tracking, no third-party advertising, no remote code.

Contact:
- GitHub Issues: https://github.com/xDeady/vetro/issues
- Telegram: https://t.me/+kOzXq43-AXw4Mzdi

## Русский

Расширение Vetro **не собирает, не передаёт и не продаёт данные пользователей**.

- Все настройки, вкладки и данные виджетов (задачи, заметки, события, ленты) хранятся **локально** — в `localStorage` и API браузера `storage.sync`/`storage.local`. Синхронизация, если включена, выполняется вашим браузером (Google/Mozilla) по их собственным политикам конфиденциальности; разработчик не имеет к ней доступа.
- Стандартные анимированные фоны встроены в пакет расширения и работают офлайн без внешних запросов. Сторонние URL фонов загружаются только если вы укажете их сами.
- Сетевые запросы выполняются только к:
  - **api.openweathermap.org** — только если включена погода и указан ваш собственный API-ключ; передаётся название настроенного вами города.
  - **api.coingecko.com** — только при включённом крипто-виджете; персональные данные не передаются.
  - **URL RSS-лент, которые вы добавили сами** — только при включённом RSS-виджете.
  - **fonts.googleapis.com** — для загрузки выбранного шрифта интерфейса.
- Необязательные разрешения (закладки, история, уведомления, доступ к сайтам для RSS) запрашиваются во время работы, используются только для отрисовки соответствующих виджетов, и данные не покидают ваш браузер.
- Никакой аналитики, трекинга, сторонней рекламы и удалённого кода.

Контакты:
- GitHub Issues: https://github.com/xDeady/vetro/issues
- Telegram: https://t.me/+kOzXq43-AXw4Mzdi
