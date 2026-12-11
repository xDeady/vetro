import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Icons from 'lucide-react';
import SearchBar from './components/layout/SearchBar';
import TabCarousel from './components/content/TabCarousel';
import StatusBar from './components/status/StatusBar';
import ConfigModal from './config/ConfigModal';
import useConfig from './hooks/useConfig';
import useWeather from './hooks/useWeather';
import useWidgetPlatform from './hooks/useWidgetPlatform';
import WidgetRuntime from './widget-platform/WidgetRuntime';
import './widget-platform/registerWidgets';
import OnboardingWizard from './config/onboarding/OnboardingWizard';
import { applyTheme } from './config/themes/presets';
import { LocaleProvider, useLocale } from './i18n/LocaleContext';
import { applyGlassVars } from './utils/glassVars';
import LayoutItem from './components/layout/LayoutItem';
import { DEFAULT_ITEM } from './components/layout/layoutConstants';
import './styles/global.css';
import './App.css';

// Virtual tab that hosts the widget dashboard (dashboard placement mode)
const DASHBOARD_TAB = {
  id: '__dashboard',
  name: 'dashboard',
  flavour: '#7daea3',
  background_url: '',
  categories: [],
  isDashboard: true,
};

function AppInner({ configState }) {
  const { config, activeTab, changeTab, updateConfig, resetToDefault, isLoading, isFirstRun } = configState;
  const { weather } = useWeather(config);
  const { t } = useLocale();
  const { widgetPlatform, updateWidgetPlatform } = useWidgetPlatform();
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  // True on the very first run — the wizard renders on top of the main UI
  // (the loading screen returns early, so it only appears once loading is done).
  const [showOnboarding, setShowOnboarding] = useState(isFirstRun);
  const [editLayout, setEditLayout] = useState(null);
  const [tabDir, setTabDir] = useState('next');
  const wrapperRef   = useRef(null);
  const wheelLockRef = useRef(false); // throttle: one switch per animation cycle

  // Navigate to a tab with explicit direction so wrap-arounds feel like
  // an infinite tape instead of reversing direction at the boundary.
  const navigateTo = useCallback((tab, dir) => {
    setTabDir(dir);
    changeTab(tab);
  }, [changeTab]);

  // Pin/unpin a widget on the main panel
  const togglePin = (id) => {
    const pinned = widgetPlatform.pinned || [];
    updateWidgetPlatform({
      pinned: pinned.includes(id) ? pinned.filter(w => w !== id) : [...pinned, id],
    });
  };

  const { sidebarElement, extraContent, dashboardContent, widgetContent, pinnedContent } =
    WidgetRuntime.useRuntime(widgetPlatform, config, activeTab, changeTab, togglePin);

  // Dashboard mode adds a virtual tab at the end instead of replacing the carousel
  const configTabs = config?.tabs;
  const widgetMode = widgetPlatform.mode;
  const globalBackground = config?.globalBackground;
  const tabsForNav = useMemo(() => {
    if (!configTabs) return [];
    return widgetMode === 'dashboard'
      ? [...configTabs, { ...DASHBOARD_TAB, background_url: globalBackground || '' }]
      : configTabs;
  }, [configTabs, widgetMode, globalBackground]);

  // Active layout: local edit state while in edit mode, persisted config otherwise
  const activeLayout = isEditMode ? (editLayout || {}) : (config.layout || {});

  const getItem = (id) => ({ ...DEFAULT_ITEM, ...(activeLayout[id] || {}) });

  const updateItem = (id, changes) => {
    setEditLayout(prev => ({
      ...prev,
      [id]: { ...DEFAULT_ITEM, ...(prev?.[id] || {}), ...changes },
    }));
  };

  const resetItem = (id) => {
    setEditLayout(prev => {
      const next = { ...(prev || {}) };
      delete next[id];
      return next;
    });
  };

  const enterEditMode = () => {
    setEditLayout(structuredClone(config.layout || {}));
    setIsEditMode(true);
  };

  const exitEditMode = (save) => {
    if (save) {
      const hasCustom = editLayout && Object.keys(editLayout).length > 0;
      updateConfig({ ...config, layout: hasCustom ? editLayout : null });
    }
    setIsEditMode(false);
    setEditLayout(null);
  };

  const resetAllLayout = () => setEditLayout({});

  // Sync glass CSS variables whenever glassEffect changes
  useEffect(() => {
    applyGlassVars(config?.interface?.glassEffect ?? 0);
  }, [config?.interface?.glassEffect]);

  // Apply theme preset + font whenever they change
  useEffect(() => {
    applyTheme(config?.theme?.preset, config?.theme?.font);
  }, [config?.theme?.preset, config?.theme?.font]);

  const completeOnboarding = ({ language, themePreset, enabled, mode }) => {
    updateConfig({
      ...config,
      locale: { ...config.locale, language },
      theme: { ...config.theme, preset: themePreset },
    });
    updateWidgetPlatform({ mode, enabled });
    setShowOnboarding(false);
  };

  // Preload all tab background images so swipe animation never stalls on network fetch
  useEffect(() => {
    if (!config?.tabs) return;
    config.tabs.forEach(tab => {
      if (tab.background_url && !tab.background_url.startsWith('data:')) {
        const img = new Image();
        img.src = tab.background_url;
      }
    });
  }, [config?.tabs]);

  // Wheel — cycles only visible tabs
  useEffect(() => {
    if (tabsForNav.length === 0 || !activeTab) return;

    const handleWheel = (e) => {
      if (isConfigOpen || isEditMode) return;
      if (!(e.target instanceof Element)) return;

      // Wheel inside the tab card or over scrollable panels never flips tabs —
      // it scrolls whatever is under the cursor
      if (e.target.closest('.tab-card, .sidebar-mode__panel, .onboarding-overlay, .pinned-panel')) {
        return;
      }

      e.preventDefault();
      if (wheelLockRef.current) return; // ignore rapid scroll events mid-animation

      const visibleTabs = tabsForNav.filter(tab => !tab.hidden);
      if (visibleTabs.length === 0) return;

      const currentIndex = visibleTabs.findIndex(tab => tab.id === activeTab?.id);
      const base = currentIndex >= 0 ? currentIndex : 0;

      const dir = e.deltaY > 0 ? 'next' : 'prev';
      const newIndex = dir === 'next'
        ? (base + 1) % visibleTabs.length
        : (base - 1 + visibleTabs.length) % visibleTabs.length;

      wheelLockRef.current = true;
      setTimeout(() => { wheelLockRef.current = false; }, 420); // slightly over animation duration

      navigateTo(visibleTabs[newIndex], dir);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [activeTab, tabsForNav, navigateTo, isConfigOpen, isEditMode]);

  // Keys: 1-N → visible tabs, Alt+1-N → all tabs by full index
  useEffect(() => {
    if (tabsForNav.length === 0 || !changeTab) return;

    const handleKeyDown = (e) => {
      // Alt+H (peek hidden tabs) works even with the settings modal open —
      // it's the only way to reveal hidden tabs there
      if (e.altKey && e.code === 'KeyH') {
        e.preventDefault();
        setIsPeeking(p => !p);
        return;
      }

      if (isConfigOpen || isEditMode) return;

      const digitMatch = e.code.match(/^Digit([1-9])$/);
      if (digitMatch) {
        const key = parseInt(digitMatch[1]);
        if (e.altKey) {
          if (key <= tabsForNav.length) {
            const target = tabsForNav[key - 1];
            const currIdx = tabsForNav.findIndex(t => t.id === activeTab?.id);
            navigateTo(target, key - 1 >= currIdx ? 'next' : 'prev');
          }
        } else {
          const visibleTabs = tabsForNav.filter(tab => !tab.hidden);
          if (key <= visibleTabs.length) {
            const target = visibleTabs[key - 1];
            const currIdx = visibleTabs.findIndex(t => t.id === activeTab?.id);
            navigateTo(target, key - 1 >= currIdx ? 'next' : 'prev');
          }
        }
        return;
      }

      if (e.ctrlKey && e.key === ',') {
        e.preventDefault();
        setIsConfigOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tabsForNav, activeTab, navigateTo, changeTab, isConfigOpen, isEditMode]);

  if (isLoading) {
    return (
      <div className="app" style={{ background: '#1a1a1a' }}>
        <div className="app__center">
          <div className="loading">{t('app.loading')}</div>
        </div>
      </div>
    );
  }

  if (!config || !config.tabs || !activeTab) {
    return (
      <div className="app" style={{ background: '#1a1a1a' }}>
        <div className="app__center">
          <div className="loading">{t('app.error')}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div
        className="app__background"
        style={{ backgroundImage: `url(${config.globalBackground || 'backgrounds/global.gif'})` }}
      />
      <div className="app__overlay" />

      <button
        className="app__config-button"
        onClick={() => setIsConfigOpen(true)}
        title={t('app.settingsTooltip')}
      >
        <Icons.Settings size={20} />
      </button>

      <button
        className={`app__edit-button${isEditMode ? ' active' : ''}`}
        onClick={() => isEditMode ? exitEditMode(true) : enterEditMode()}
        title={t('settings.general.editLayoutTooltip')}
      >
        {isEditMode ? <Icons.Check size={20} /> : <Icons.Pencil size={20} />}
      </button>

      <div className="app__center">
        <div
          className={`app__content-wrapper${isEditMode ? ' app__content-wrapper--editing' : ''}`}
          ref={wrapperRef}
        >
          <LayoutItem
            label="Search Bar"
            item={getItem('searchBar')}
            onChange={(ch) => updateItem('searchBar', ch)}
            onReset={() => resetItem('searchBar')}
            isEditMode={isEditMode}
            wrapperRef={wrapperRef}
          >
            <SearchBar config={config} />
          </LayoutItem>

          <LayoutItem
            label="Tab Carousel"
            item={getItem('tabCarousel')}
            onChange={(ch) => updateItem('tabCarousel', ch)}
            onReset={() => resetItem('tabCarousel')}
            isEditMode={isEditMode}
            wrapperRef={wrapperRef}
          >
            <div className="app__tab-container">
              <TabCarousel
                tabs={tabsForNav}
                activeTab={activeTab}
                onTabChange={(tab) => {
                  const visibleTabs = tabsForNav.filter(t => !t.hidden);
                  const currIdx = visibleTabs.findIndex(t => t.id === activeTab?.id);
                  const nextIdx = visibleTabs.findIndex(t => t.id === tab.id);
                  navigateTo(tab, nextIdx >= currIdx ? 'next' : 'prev');
                }}
                animation={config.interface?.tabAnimation || 'slide'}
                direction={tabDir}
                extraContent={extraContent}
                widgetContent={widgetContent}
                dashboardContent={dashboardContent}
              />
            </div>
          </LayoutItem>

          {pinnedContent && (
            <LayoutItem
              label="Pinned Widgets"
              item={getItem('pinnedWidgets')}
              onChange={(ch) => updateItem('pinnedWidgets', ch)}
              onReset={() => resetItem('pinnedWidgets')}
              isEditMode={isEditMode}
              wrapperRef={wrapperRef}
            >
              {pinnedContent}
            </LayoutItem>
          )}

          <LayoutItem
            label="Status Bar"
            item={getItem('statusBar')}
            onChange={(ch) => updateItem('statusBar', ch)}
            onReset={() => resetItem('statusBar')}
            isEditMode={isEditMode}
            wrapperRef={wrapperRef}
          >
            <StatusBar
              tabs={tabsForNav}
              activeTab={activeTab}
              onTabChange={changeTab}
              config={config}
              weather={weather}
              isPeeking={isPeeking}
            />
          </LayoutItem>
        </div>
      </div>

      {isEditMode && (
        <div className="app__layout-panel">
          <span className="app__layout-panel__hint">
            Drag to move · Handles for width · Corner to scale
          </span>
          <button className="app__layout-panel__btn" onClick={resetAllLayout}>
            <Icons.RotateCcw size={14} /> {t('settings.general.editLayoutResetAll')}
          </button>
          <button className="app__layout-panel__btn app__layout-panel__btn--primary" onClick={() => exitEditMode(true)}>
            <Icons.Check size={14} /> {t('settings.general.editLayoutDone')}
          </button>
        </div>
      )}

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
        isPeeking={isPeeking}
      />

      {sidebarElement}

      {showOnboarding && (
        <OnboardingWizard
          initialLanguage={config.locale?.language}
          initialTheme={config.theme?.preset}
          onComplete={completeOnboarding}
        />
      )}
    </div>
  );
}

function App() {
  const configState = useConfig();
  return (
    <LocaleProvider config={configState.config}>
      <AppInner configState={configState} />
    </LocaleProvider>
  );
}

export default App;
