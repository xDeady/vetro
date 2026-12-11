# Vetro

Стартовая страница / новая вкладка для браузера в стиле glassmorphism, расширяемая платформой виджетов. Работает как обычное веб-приложение и как браузерное расширение (Chrome + Firefox, Manifest V3). Вдохновлена стартовыми страницами Tartarus и Dawn.

- **Firefox Add-ons:** https://addons.mozilla.org/firefox/addon/vetro-glass-new-tab/
- **Telegram:** https://t.me/+kOzXq43-AXw4Mzdi
- **Boosty:** https://boosty.to/xdeady

## Возможности

- **Вкладки-страницы** с категориями ссылок, 8 типов анимаций переключения (swipe, vortex, fade, zoom, cube, depth, flip, slideUp), навигация колесом мыши и клавишами 1–9 / Alt+1–9
- **Поиск** с несколькими движками и префиксами (`!g`, `!y`, `!r`, `!w`)
- **Виджеты** (11 штук) с 4 режимами размещения — внутри вкладок, боковая панель, дашборд-сетка, вкладка-виджет:
  - Продуктивность: Todo, заметки (Markdown), Pomodoro, обратный отсчёт, календарь
  - Браузер: закладки, топ сайтов, история (только в расширении)
  - Информация: RSS-ленты, крипто-тикеры (CoinGecko), цитата дня (офлайн)
- **Темы**: Gruvbox, Nord, Catppuccin, Tokyo Night, Dracula + выбор шрифта
- **Настройка макета**: перетаскивание и масштабирование блоков прямо на странице
- **i18n**: 10 языков + загрузка собственного перевода из JSON
- **Экспорт/импорт** всего конфига и данных виджетов в JSON
- **Онбординг** при первом запуске
- Погода (OpenWeatherMap), часы, быстрая ссылка, регулируемый glass-эффект

## Разработка

```bash
npm install
npm run dev       # dev-сервер Vite
npm test          # vitest
npm run lint      # eslint
npm run build     # сборка в dist/
```

## Установка как расширение

1. `npm run build`
2. Chrome: `chrome://extensions` → Developer mode → Load unpacked → выбрать `dist/`
3. Firefox: `about:debugging` → This Firefox → Load Temporary Add-on → выбрать `dist/manifest.json`

## Публикация в сторах

`npm run package` собирает `release/vetro-<version>.zip` для Chrome Web Store и addons.mozilla.org. Тексты листингов, обоснования разрешений и пошаговые инструкции: `docs/store-listing.md`. Политика конфиденциальности: `PRIVACY.md`.

## Структура

```
src/
  components/       UI-компоненты (поиск, карусель вкладок, статус-бар, и т.д.)
  config/           ConfigModal, дефолтный конфиг, темы, онбординг
  hooks/            useConfig, useWeather, useWidgetPlatform
  i18n/             переводы и LocaleContext
  widget-platform/  реестр, рантайм и 4 режима размещения виджетов
  widgets/          реализации виджетов (по папке на виджет)
  utils/            extensionStorage (browser.storage.sync/local + fallback), glassVars
```

Конфиг страницы хранится в `localStorage`, данные виджетов — в `browser.storage.sync` (с fallback на `localStorage` вне расширения), крупные кэши (RSS) — в `browser.storage.local`.

Дизайн-документ и планы: `docs/superpowers/`.
