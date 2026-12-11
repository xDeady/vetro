import React, { useState, useEffect } from 'react';
import * as Icons from 'lucide-react';
import GlassContainer from '../components/layout/GlassContainer';
import IconPicker from '../components/ui/IconPicker';
import { useLocale } from '../i18n/LocaleContext';
import { LANGUAGE_NAMES } from '../i18n/localeData';
import en from '../i18n/en';
import CustomSelect from '../components/ui/CustomSelect';
import { applyGlassVars } from '../utils/glassVars';
import { applyTheme, THEME_PRESETS, FONT_OPTIONS } from './themes/presets';
import { extensionStorage } from '../utils/extensionStorage';
import { getAllWidgets } from '../widget-platform/WidgetRegistry';
import manifest from '../../public/manifest.json';
import './ConfigModal.css';

const validateConfig = (cfg) => {
  if (typeof cfg !== 'object' || cfg === null) return false;
  if (!Array.isArray(cfg.tabs) || cfg.tabs.length === 0) return false;
  for (const tab of cfg.tabs) {
    if (!tab.id || typeof tab.name !== 'string') return false;
    if (!Array.isArray(tab.categories)) return false;
  }
  return true;
};

const handleImageUpload = (event, callback) => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    alert('File too large. Maximum size: 5 MB');
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    if (!window.confirm('Large image (>2 MB) may cause localStorage to fill up. Continue?')) return;
  }
  const reader = new FileReader();
  reader.onload = (e) => callback(e.target.result);
  reader.readAsDataURL(file);
  event.target.value = '';
};

const ConfigModal = ({ isOpen, onClose, config, onSave, onReset, widgetPlatform, onSaveWidgetPlatform, isPeeking }) => {
  const { t } = useLocale();
  const [activeSection, setActiveSection] = useState('general');
  const [editedConfig, setEditedConfig] = useState(() => structuredClone(config));
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    setEditedConfig(structuredClone(config));
  }, [config]);

  if (!isOpen) return null;

  const showStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2000);
  };

  const handleSave = () => {
    onSave(editedConfig);
    showStatus(t('settings.buttons.saved'));
  };

  const handleExport = async () => {
    // Full bundle: page config + widget platform settings + per-widget data
    const widgets = getAllWidgets();
    const keys = ['widgetPlatform', ...widgets.map(w => w.storageKey)];
    let stored = {};
    try { stored = await extensionStorage.get(keys); } catch { /* storage unavailable */ }
    const bundle = {
      version: 2,
      config: editedConfig,
      widgetPlatform: widgetPlatform || null,
      widgetData: Object.fromEntries(widgets.map(w => [w.storageKey, stored[w.storageKey] ?? null])),
    };
    const dataStr = JSON.stringify(bundle, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `startpage-config-${new Date().toISOString().slice(0, 10)}.json`);
    link.click();
    showStatus(t('settings.buttons.exported'));
  };

  const handleImport = (event) => {
    const reader = new FileReader();
    reader.readAsText(event.target.files[0], 'UTF-8');
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        // Accept both the full bundle and a legacy plain config
        const cfg = imported.config ?? imported;
        if (!validateConfig(cfg)) {
          alert('Invalid config file: missing required fields (tabs, tab.id, tab.name, tab.categories)');
          return;
        }
        setEditedConfig(cfg);
        if (imported.config) {
          if (imported.widgetPlatform) onSaveWidgetPlatform?.(imported.widgetPlatform);
          const data = Object.fromEntries(
            Object.entries(imported.widgetData || {}).filter(([, v]) => v != null)
          );
          if (Object.keys(data).length > 0) extensionStorage.set(data);
        }
        showStatus(t('settings.buttons.imported'));
      } catch {
        alert('Error parsing JSON file');
      }
    };
    event.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm('Reset all settings to default?')) {
      onReset();
      onClose();
    }
  };

  const handleCustomLangUpload = (event) => {
    const reader = new FileReader();
    reader.readAsText(event.target.files[0], 'UTF-8');
    reader.onload = (e) => {
      try {
        const translations = JSON.parse(e.target.result);
        if (typeof translations !== 'object' || translations === null) throw new Error();
        setEditedConfig(prev => ({
          ...prev,
          locale: { ...prev.locale, language: 'custom', customTranslations: translations },
        }));
        showStatus(t('settings.language.loaded'));
      } catch {
        alert(t('settings.language.error'));
      }
    };
    event.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const dataStr = JSON.stringify(en, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', 'startpage-lang-template.json');
    link.click();
  };

  // --- General / Weather / Clock / Fastlink helpers ---
  const set = (path, value) => {
    setEditedConfig(prev => {
      const next = structuredClone(prev);
      const keys = path.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  };

  // --- Tab CRUD ---
  const addTab = () => {
    const id = `tab-${Date.now()}`;
    setEditedConfig(prev => ({
      ...prev,
      tabs: [...prev.tabs, { id, name: 'new', flavour: '#7daea3', background_url: '', categories: [] }],
    }));
  };

  const removeTab = (tabIdx) => {
    if (editedConfig.tabs.length <= 1) return;
    setEditedConfig(prev => ({ ...prev, tabs: prev.tabs.filter((_, i) => i !== tabIdx) }));
  };

  const updateTab = (tabIdx, field, value) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx] = { ...tabs[tabIdx], [field]: value };
      return { ...prev, tabs };
    });
  };

  // --- Category CRUD ---
  const addCategory = (tabIdx) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx].categories = [...(tabs[tabIdx].categories || []), { name: 'New Category', links: [] }];
      return { ...prev, tabs };
    });
  };

  const removeCategory = (tabIdx, catIdx) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx].categories = tabs[tabIdx].categories.filter((_, i) => i !== catIdx);
      return { ...prev, tabs };
    });
  };

  const updateCategory = (tabIdx, catIdx, field, value) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx].categories[catIdx] = { ...tabs[tabIdx].categories[catIdx], [field]: value };
      return { ...prev, tabs };
    });
  };

  // --- Link CRUD ---
  const addLink = (tabIdx, catIdx) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx].categories[catIdx].links = [
        ...(tabs[tabIdx].categories[catIdx].links || []),
        { name: 'link', fullName: 'Link', url: 'https://', icon: 'Link', iconColor: '#ffffff' },
      ];
      return { ...prev, tabs };
    });
  };

  const removeLink = (tabIdx, catIdx, linkIdx) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx].categories[catIdx].links = tabs[tabIdx].categories[catIdx].links.filter((_, i) => i !== linkIdx);
      return { ...prev, tabs };
    });
  };

  const updateLink = (tabIdx, catIdx, linkIdx, field, value) => {
    setEditedConfig(prev => {
      const tabs = structuredClone(prev.tabs);
      tabs[tabIdx].categories[catIdx].links[linkIdx] = {
        ...tabs[tabIdx].categories[catIdx].links[linkIdx],
        [field]: value,
      };
      return { ...prev, tabs };
    });
  };

  return (
    <div className="config-modal-overlay" onClick={onClose}>
      <GlassContainer className="config-modal" onClick={e => e.stopPropagation()}>
        <div className="config-modal__header">
          <h2 className="config-modal__title">{t('settings.title')}</h2>
          <button className="config-modal__close" onClick={onClose}>
            <Icons.X size={20} />
          </button>
        </div>

        <div className="config-modal__tabs">
          {[
            { id: 'general', icon: 'Settings', label: t('settings.nav.general') },
            { id: 'weather', icon: 'Cloud', label: t('settings.nav.weather') },
            { id: 'tabs', icon: 'Layout', label: t('settings.nav.tabs') },
            { id: 'widgets', icon: 'Puzzle', label: t('settings.nav.widgets') },
            { id: 'about', icon: 'Info', label: t('settings.nav.about') },
          ].map(({ id, icon, label }) => {
            const Icon = Icons[icon];
            return (
              <button
                key={id}
                className={`config-modal__tab ${activeSection === id ? 'active' : ''}`}
                onClick={() => setActiveSection(id)}
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </div>

        <div className="config-modal__content">
          {/* General */}
          {activeSection === 'general' && (
            <div className="config-section">
              <h3 className="config-section__title">{t('settings.language.title')}</h3>
              <div className="config-field">
                <label>{t('settings.language.select')}</label>
                <CustomSelect
                  value={editedConfig.locale?.language || 'en'}
                  onChange={v => set('locale.language', v)}
                  options={[
                    ...Object.entries(LANGUAGE_NAMES).map(([code, name]) => ({ value: code, label: name })),
                    { value: 'custom', label: t('settings.language.custom') },
                  ]}
                />
              </div>
              {editedConfig.locale?.language === 'custom' && (
                <div className="config-field">
                  <label>{t('settings.language.uploadFile')}</label>
                  <div className="config-field-row">
                    <label className="config-upload-btn config-upload-btn--full">
                      <Icons.Upload size={14} /> {t('settings.buttons.upload')}
                      <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleCustomLangUpload} />
                    </label>
                    <button type="button" className="config-upload-btn" onClick={handleDownloadTemplate}>
                      <Icons.Download size={14} /> {t('settings.language.downloadTemplate')}
                    </button>
                  </div>
                  {editedConfig.locale?.customTranslations && (
                    <small style={{ color: 'var(--flavour-5)' }}>✓ {t('settings.language.loaded')}</small>
                  )}
                </div>
              )}

              <h3 className="config-section__title">{t('settings.general.background')}</h3>
              <div className="config-field">
                <label>{t('settings.general.backgroundUrl')}</label>
                <div className="config-field-row">
                  <input
                    type="text"
                    value={editedConfig.globalBackground || ''}
                    onChange={e => set('globalBackground', e.target.value)}
                    placeholder="https://example.com/bg.gif"
                  />
                  <label className="config-upload-btn" title={t('settings.buttons.upload')}>
                    <Icons.Upload size={14} />
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(e, url => set('globalBackground', url))} />
                  </label>
                </div>
              </div>

              <h3 className="config-section__title">{t('settings.general.theme')}</h3>
              <div className="config-field">
                <label>{t('settings.general.themePreset')}</label>
                <CustomSelect
                  value={editedConfig.theme?.preset || 'default'}
                  onChange={v => {
                    set('theme.preset', v);
                    applyTheme(v, editedConfig.theme?.font);
                  }}
                  options={Object.entries(THEME_PRESETS).map(([id, p]) => ({ value: id, label: p.name }))}
                />
              </div>
              <div className="config-field">
                <label>{t('settings.general.themeFont')}</label>
                <CustomSelect
                  value={editedConfig.theme?.font || 'Roboto'}
                  onChange={v => {
                    set('theme.font', v);
                    applyTheme(editedConfig.theme?.preset, v);
                  }}
                  options={FONT_OPTIONS.map(f => ({ value: f, label: f }))}
                />
              </div>

              <h3 className="config-section__title">{t('settings.general.clock')}</h3>
              <div className="config-field">
                <label>{t('settings.general.clockFormat')}</label>
                <CustomSelect
                  value={editedConfig.clock?.format || 'H:i'}
                  onChange={v => set('clock.format', v)}
                  options={[
                    { value: 'H:i',   label: t('settings.general.clockFormat24') },
                    { value: 'h:i A', label: t('settings.general.clockFormat12') },
                    { value: 'H:i:s', label: t('settings.general.clockFormatSeconds') },
                  ]}
                />
              </div>
              <div className="config-field">
                <label>{t('settings.general.clockColor')}</label>
                <input type="color" value={editedConfig.clock?.iconColor || '#ea6962'} onChange={e => set('clock.iconColor', e.target.value)} />
              </div>

              <h3 className="config-section__title">{t('settings.general.fastlink')}</h3>
              <div className="config-field config-field--checkbox">
                <label>
                  <input type="checkbox" checked={editedConfig.fastlink?.enabled || false} onChange={e => set('fastlink.enabled', e.target.checked)} />
                  {t('settings.general.fastlinkEnable')}
                </label>
              </div>
              <div className="config-field">
                <label>{t('settings.general.fastlinkUrl')}</label>
                <input type="text" value={editedConfig.fastlink?.url || ''} onChange={e => set('fastlink.url', e.target.value)} placeholder="https://chat.openai.com" disabled={!editedConfig.fastlink?.enabled} />
              </div>
              <div className="config-field">
                <label>{t('settings.general.fastlinkIcon')}</label>
                <IconPicker value={editedConfig.fastlink?.icon || 'Sparkles'} onChange={v => set('fastlink.icon', v)} />
              </div>

              <h3 className="config-section__title">{t('settings.general.interface')}</h3>
              <div className="config-field config-field--checkbox">
                <label>
                  <input type="checkbox" checked={editedConfig.interface?.openLastVisitedTab || false} onChange={e => set('interface.openLastVisitedTab', e.target.checked)} />
                  {t('settings.general.restoreTab')}
                </label>
              </div>
              <div className="config-field">
                <label>{t('settings.general.tabAnimation')}</label>
                <CustomSelect
                  value={editedConfig.interface?.tabAnimation || 'slide'}
                  onChange={v => set('interface.tabAnimation', v)}
                  options={[
                    { value: 'swipe',   label: t('settings.general.tabAnimSwipe') },
                    { value: 'vortex',  label: t('settings.general.tabAnimVortex') },
                    { value: 'fade',    label: t('settings.general.tabAnimFade') },
                    { value: 'zoom',    label: t('settings.general.tabAnimZoom') },
                    { value: 'cube',    label: t('settings.general.tabAnimCube') },
                    { value: 'depth',   label: t('settings.general.tabAnimDepth') },
                    { value: 'flip',    label: t('settings.general.tabAnimFlip') },
                    { value: 'slideUp', label: t('settings.general.tabAnimSlideUp') },
                  ]}
                />
              </div>
              <div className="config-field">
                <label>{t('settings.general.glassEffect')}</label>
                <div className="config-glass-slider">
                  <span className="config-glass-slider__label">{t('settings.general.glassEffectFrosted')}</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={editedConfig.interface?.glassEffect ?? 0}
                    onChange={e => {
                      const val = Number(e.target.value);
                      set('interface.glassEffect', val);
                      applyGlassVars(val);
                    }}
                    className="config-glass-slider__range"
                  />
                  <span className="config-glass-slider__label">{t('settings.general.glassEffectLiquid')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Weather */}
          {activeSection === 'weather' && (
            <div className="config-section">
              <h3 className="config-section__title">{t('settings.weather.title')}</h3>
              <div className="config-field config-field--checkbox">
                <label>
                  <input type="checkbox" checked={editedConfig.weather?.enabled || false} onChange={e => set('weather.enabled', e.target.checked)} />
                  {t('settings.weather.show')}
                </label>
              </div>
              <div className="config-field">
                <label>{t('settings.weather.city')}</label>
                <input type="text" value={editedConfig.weather?.location || ''} onChange={e => set('weather.location', e.target.value)} placeholder="Moscow, Russia" disabled={!editedConfig.weather?.enabled} />
              </div>
              <div className="config-field">
                <label>{t('settings.weather.apiKey')}</label>
                <input type="password" value={editedConfig.weather?.apiKey || ''} onChange={e => set('weather.apiKey', e.target.value)} placeholder="your-api-key" disabled={!editedConfig.weather?.enabled} />
                <small>{t('settings.weather.apiKeyHint')}{' '}<a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer">openweathermap.org</a></small>
              </div>
              <div className="config-field">
                <label>{t('settings.weather.scale')}</label>
                <CustomSelect
                  value={editedConfig.weather?.scale || 'C'}
                  onChange={v => set('weather.scale', v)}
                  disabled={!editedConfig.weather?.enabled}
                  options={[
                    { value: 'C', label: t('settings.weather.celsius') },
                    { value: 'F', label: t('settings.weather.fahrenheit') },
                  ]}
                />
              </div>
            </div>
          )}

          {/* Tabs */}
          {activeSection === 'tabs' && (
            <div className="config-section">
              <div className="config-section-header">
                <h3 className="config-section__title" style={{ margin: 0 }}>{t('settings.tabsSection.title')}</h3>
                <button className="config-btn-small config-btn-small--add" onClick={addTab}>
                  <Icons.Plus size={13} /> {t('settings.tabsSection.addTab')}
                </button>
              </div>

              {/* Hidden tabs stay out of the list — Alt+H (peek) reveals them */}
              {editedConfig.tabs?.map((tab, tabIdx) => ({ tab, tabIdx }))
                .filter(({ tab }) => isPeeking || !tab.hidden)
                .map(({ tab, tabIdx }) => (
                <div key={tab.id || tabIdx} className="config-tab-editor">
                  <div className="config-tab-editor__header">
                    <span className="config-tab-color-dot" style={{ backgroundColor: tab.flavour }} />
                    <span className="config-tab-editor__title">{t('settings.tabsSection.tabLabel', { n: tabIdx + 1, name: tab.name })}</span>
                    {tab.hidden && <span className="config-tab-hidden-badge">{t('settings.tabsSection.hidden')}</span>}
                    <button className="config-icon-btn config-icon-btn--subtle" onClick={() => updateTab(tabIdx, 'hidden', !tab.hidden)} title={tab.hidden ? t('settings.tabsSection.showTab') : t('settings.tabsSection.hideTab')}>
                      {tab.hidden ? <Icons.EyeOff size={14} /> : <Icons.Eye size={14} />}
                    </button>
                    <button className="config-icon-btn config-icon-btn--danger" onClick={() => removeTab(tabIdx)} disabled={editedConfig.tabs.length <= 1} title={t('settings.tabsSection.deleteTab')}>
                      <Icons.Trash2 size={14} />
                    </button>
                  </div>

                  <div className="config-tab-fields">
                    <div className="config-field">
                      <label>{t('settings.tabsSection.name')}</label>
                      <input type="text" value={tab.name} onChange={e => updateTab(tabIdx, 'name', e.target.value)} />
                    </div>
                    <div className="config-field config-field--inline">
                      <label>{t('settings.tabsSection.accentColor')}</label>
                      <input type="color" value={tab.flavour} onChange={e => updateTab(tabIdx, 'flavour', e.target.value)} />
                    </div>
                    <div className="config-field">
                      <label>{t('settings.tabsSection.background')}</label>
                      <div className="config-field-row">
                        <input type="text" value={tab.background_url} onChange={e => updateTab(tabIdx, 'background_url', e.target.value)} placeholder="https://example.com/banner.gif" />
                        <label className="config-upload-btn" title={t('settings.buttons.upload')}>
                          <Icons.Upload size={14} />
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(e, url => updateTab(tabIdx, 'background_url', url))} />
                        </label>
                      </div>
                    </div>
                    <div className="config-field">
                      <label>{t('settings.tabsSection.tabContent')}</label>
                      <CustomSelect
                        value={tab.widgetId || ''}
                        onChange={v => updateTab(tabIdx, 'widgetId', v || null)}
                        options={[
                          { value: '', label: t('settings.tabsSection.contentLinks') },
                          ...getAllWidgets().map(w => ({ value: w.id, label: w.name })),
                        ]}
                      />
                      {tab.widgetId && (
                        <small>{t('settings.tabsSection.tabContentHint')}</small>
                      )}
                    </div>
                  </div>

                  <div className="config-categories">
                    <div className="config-categories__header">
                      <span className="config-categories__label">{t('settings.tabsSection.categories')}</span>
                      <button className="config-btn-small config-btn-small--add" onClick={() => addCategory(tabIdx)}>
                        <Icons.Plus size={12} /> {t('settings.tabsSection.addCategory')}
                      </button>
                    </div>

                    {(tab.categories || []).map((cat, catIdx) => (
                      <div key={catIdx} className="config-category-editor">
                        <div className="config-category-editor__header">
                          <input type="text" className="config-category-name-input" value={cat.name} onChange={e => updateCategory(tabIdx, catIdx, 'name', e.target.value)} placeholder={t('settings.tabsSection.categoryName')} />
                          <button className="config-icon-btn config-icon-btn--subtle" onClick={() => removeCategory(tabIdx, catIdx)}>
                            <Icons.X size={13} />
                          </button>
                        </div>

                        <div className="config-links">
                          {(cat.links || []).map((link, linkIdx) => (
                            <div key={linkIdx} className="config-link-editor">
                              <div className="config-link-row">
                                <input type="text" value={link.name} onChange={e => updateLink(tabIdx, catIdx, linkIdx, 'name', e.target.value)} placeholder={t('settings.tabsSection.linkShortName')} className="config-link-input config-link-input--short" />
                                <input type="text" value={link.fullName || ''} onChange={e => updateLink(tabIdx, catIdx, linkIdx, 'fullName', e.target.value)} placeholder={t('settings.tabsSection.linkFullName')} className="config-link-input" />
                                <button className="config-icon-btn config-icon-btn--danger" onClick={() => removeLink(tabIdx, catIdx, linkIdx)}>
                                  <Icons.Trash2 size={12} />
                                </button>
                              </div>
                              <div className="config-link-row">
                                <input type="text" value={link.url} onChange={e => updateLink(tabIdx, catIdx, linkIdx, 'url', e.target.value)} placeholder={t('settings.tabsSection.linkUrl')} className="config-link-input config-link-input--url" />
                              </div>
                              <div className="config-link-row config-link-row--icon">
                                <div className="config-link-icon-picker">
                                  <IconPicker value={link.icon || 'Link'} onChange={v => updateLink(tabIdx, catIdx, linkIdx, 'icon', v)} />
                                </div>
                                <div className="config-link-color">
                                  <span className="config-link-color__label">{t('settings.tabsSection.linkColor')}</span>
                                  <input type="color" value={link.iconColor || '#ffffff'} onChange={e => updateLink(tabIdx, catIdx, linkIdx, 'iconColor', e.target.value)} />
                                </div>
                              </div>
                            </div>
                          ))}
                          <button className="config-add-link-btn" onClick={() => addLink(tabIdx, catIdx)}>
                            <Icons.Plus size={12} /> {t('settings.tabsSection.addLink')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Widgets */}
          {activeSection === 'widgets' && (() => {
            const allWidgets = getAllWidgets();
            const enabled = widgetPlatform?.enabled || [];
            const toggleWidget = (id, checked) => {
              const next = checked ? [...enabled, id] : enabled.filter(w => w !== id);
              onSaveWidgetPlatform?.({ enabled: next });
            };
            return (
              <div className="config-section">
                <h3 className="config-section__title">{t('settings.widgets.modeTitle')}</h3>
                <div className="config-field">
                  <label>{t('settings.widgets.mode')}</label>
                  <CustomSelect
                    value={widgetPlatform?.mode || 'intabs'}
                    onChange={v => onSaveWidgetPlatform?.({ mode: v })}
                    options={[
                      { value: 'intabs',      label: t('settings.widgets.modeInTabs') },
                      { value: 'sidebar',     label: t('settings.widgets.modeSidebar') },
                      { value: 'dashboard',   label: t('settings.widgets.modeDashboard') },
                      { value: 'tabaswidget', label: t('settings.widgets.modeTabAsWidget') },
                    ]}
                  />
                </div>

                <h3 className="config-section__title">{t('settings.widgets.enabled')}</h3>
                {allWidgets.length === 0 ? (
                  <p className="config-widgets-empty">{t('settings.widgets.none')}</p>
                ) : (
                  allWidgets.map(w => {
                    const isPinned = (widgetPlatform?.pinned || []).includes(w.id);
                    const togglePinned = () => {
                      const pinned = widgetPlatform?.pinned || [];
                      onSaveWidgetPlatform?.({
                        pinned: isPinned ? pinned.filter(id => id !== w.id) : [...pinned, w.id],
                      });
                    };
                    return (
                      <div key={w.id} className="config-field config-field--checkbox config-widget-row">
                        <label>
                          <input
                            type="checkbox"
                            checked={enabled.includes(w.id)}
                            onChange={e => toggleWidget(w.id, e.target.checked)}
                          />
                          {w.name}
                        </label>
                        <button
                          type="button"
                          className="config-icon-btn config-icon-btn--subtle"
                          style={isPinned ? { color: 'var(--flavour-1)' } : undefined}
                          onClick={togglePinned}
                          title={isPinned ? t('widgets.common.unpin') : t('widgets.common.pin')}
                        >
                          {isPinned ? <Icons.PinOff size={13} /> : <Icons.Pin size={13} />}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })()}

          {/* About */}
          {activeSection === 'about' && (
            <div className="config-section config-section--about">
              <div className="about-header">
                <Icons.Sparkles size={48} className="about-icon" />
                <h2>Vetro</h2>
                <p className="about-version">{t('settings.about.version', { v: manifest.version })}</p>
              </div>
              <div className="about-content">
                <h3>{t('settings.about.aboutTitle')}</h3>
                <p>{t('settings.about.desc')}</p>
                <h3>{t('settings.about.support')}</h3>
                <div className="about-links">
                  <a href="https://github.com/xDeady/vetro" target="_blank" rel="noopener noreferrer" className="about-link">
                    <Icons.Github size={20} /> GitHub
                  </a>
                  <a href="https://boosty.to/xdeady" target="_blank" rel="noopener noreferrer" className="about-link">
                    <Icons.Coffee size={20} /> Boosty
                  </a>
                  <a href="https://t.me/+kOzXq43-AXw4Mzdi" target="_blank" rel="noopener noreferrer" className="about-link">
                    <Icons.Send size={20} /> Telegram
                  </a>
                </div>
                <h3>{t('settings.about.stack')}</h3>
                <div className="about-tech">
                  {['React 19', 'Vite 8', 'Lucide Icons', 'CSS3', 'Glassmorphism', 'Neumorphism'].map(tag => (
                    <span key={tag} className="tech-tag">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="config-modal__footer">
          <div className="config-modal__status">
            {statusMsg && <span className="config-status">{statusMsg}</span>}
          </div>
          <div className="config-modal__buttons">
            <input type="file" id="import-file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
            <button className="config-button config-button--secondary" onClick={() => document.getElementById('import-file').click()}>
              <Icons.Upload size={16} /> {t('settings.buttons.import')}
            </button>
            <button className="config-button config-button--secondary" onClick={handleExport}>
              <Icons.Download size={16} /> {t('settings.buttons.export')}
            </button>
            <button className="config-button config-button--danger" onClick={handleReset}>
              <Icons.RefreshCw size={16} /> {t('settings.buttons.reset')}
            </button>
            <button className="config-button config-button--primary" onClick={handleSave}>
              <Icons.Save size={16} /> {t('settings.buttons.save')}
            </button>
          </div>
        </div>
      </GlassContainer>
    </div>
  );
};

export default ConfigModal;
