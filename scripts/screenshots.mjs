// Takes store-listing screenshots (1280×800) of the running dev server
// using the system Chromium. Usage: npm run dev (in another shell), then
//   node scripts/screenshots.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import defaultConfig from '../src/config/userconfig.js';

const BASE = 'http://localhost:5173';
const OUT = 'docs/store-assets/screenshots';
const EXEC = process.env.CHROMIUM_PATH || '/usr/bin/chromium-browser';

mkdirSync(OUT, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

// Demo widget data so the shots don't show empty states
const WIDGET_DATA = {
  'ext:widget_todo': {
    tasks: [
      { id: 1, text: 'Review pull requests', done: false, priority: 'high' },
      { id: 2, text: 'Prepare release notes', done: false, priority: 'med' },
      { id: 3, text: 'Water the plants', done: true, priority: 'low' },
    ],
  },
  'ext:widget_pomodoro': { workMin: 25, breakMin: 5, sessions: 3, sessionsDate: today },
  'ext:widget_countdown': {
    events: [
      { id: 1, title: 'Product launch', date: inDays(12) },
      { id: 2, title: 'Vacation', date: inDays(34) },
    ],
  },
  'ext:widget_calendar': {
    events: [
      { id: 1, date: today, title: 'Team standup' },
      { id: 2, date: today, title: 'Dentist 15:30' },
    ],
  },
};

const ENABLED = ['todo', 'pomodoro', 'quote', 'calendar', 'countdown', 'notes'];

const browser = await chromium.launch({
  executablePath: EXEC,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=en-US'],
});

async function scenario(name, { widgetPlatform, seeds = WIDGET_DATA, fresh = false, actions, vp, downscale } = {}) {
  const ctx = await browser.newContext({
    viewport: vp || { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    locale: 'en-US',
  });
  await ctx.addInitScript(([cfg, wp, extra]) => {
    if (cfg) localStorage.setItem('startpage-config', JSON.stringify(cfg));
    if (wp) localStorage.setItem('ext:widgetPlatform', JSON.stringify(wp));
    for (const [k, v] of Object.entries(extra || {})) {
      localStorage.setItem(k, JSON.stringify(v));
    }
  }, [fresh ? null : defaultConfig, widgetPlatform ?? null, seeds]);
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(1600); // fonts, backgrounds, first animations
  if (actions) await actions(page);
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path });
  if (downscale) execSync(`convert ${path} -resize 1280x800 ${path}`);
  await ctx.close();
  console.log('✓', name);
}

const wp = (over) => ({ mode: 'intabs', enabled: ENABLED, layout: {}, pinned: [], ...over });

await scenario('01-main', { widgetPlatform: wp() });

await scenario('02-widget-overlay', {
  widgetPlatform: wp(),
  actions: async (page) => {
    await page.click('.intabs-tiles__tile[title="Todo List"]');
    await page.waitForTimeout(500);
  },
});

await scenario('03-pinned-panel', {
  widgetPlatform: wp({ pinned: ['pomodoro', 'quote', 'countdown'] }),
  // The column (search + carousel + pinned + status) is taller than 800px —
  // shoot at the same 1.6 aspect ratio but larger, then downscale
  vp: { width: 1600, height: 1000 },
  downscale: true,
});

await scenario('04-dashboard', {
  widgetPlatform: wp({ mode: 'dashboard' }),
  actions: async (page) => {
    const tabs = page.locator('.status-bar__tab');
    await tabs.last().click();
    await page.waitForTimeout(800);
  },
});

await scenario('05-settings', {
  widgetPlatform: wp(),
  actions: async (page) => {
    await page.keyboard.press('Control+,');
    await page.waitForTimeout(400);
    await page.click('.config-modal__tab:has-text("Widgets")');
    await page.waitForTimeout(300);
  },
});

await scenario('06-sidebar', {
  widgetPlatform: wp({ mode: 'sidebar' }),
  actions: async (page) => {
    await page.click('.sidebar-mode__toggle');
    await page.waitForTimeout(600);
  },
});

await scenario('07-onboarding', { fresh: true, seeds: {} });

await browser.close();
console.log(`\nDone → ${OUT}/`);
