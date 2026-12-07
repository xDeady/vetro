import React from 'react';
import * as Icons from 'lucide-react';
import GlassContainer from '../layout/GlassContainer';
import Clock from './Clock';
import { useLocale } from '../../i18n/LocaleContext';
import './StatusBar.css';

const StatusBar = ({ tabs, activeTab, onTabChange, config, weather, isPeeking }) => {
  const { t } = useLocale();
  const FastLinkIcon = Icons[config.fastlink?.icon] || Icons.Link;
  const visibleTabs = tabs.filter(tab => !tab.hidden);
  const isActiveHidden = activeTab?.hidden;

  const displayTabs = isPeeking ? tabs : visibleTabs;

  // Peek stays on until Alt+H — clicking a revealed tab must not hide it again,
  // otherwise there's no way to manage it in settings afterwards
  const handleTabClick = (tab) => {
    onTabChange(tab);
  };

  return (
    <GlassContainer className="status-bar" variant="secondary">
      <div className="status-bar__content">
        <div className="status-bar__tabs">
          {displayTabs.map((tab) => {
            const isActive = tab.id === activeTab?.id;
            return (
              <button
                key={tab.id}
                className={`status-bar__tab ${isActive ? 'active' : ''} ${tab.hidden ? 'hidden-tab' : ''}`}
                onClick={() => handleTabClick(tab)}
                title={tab.hidden ? t('statusBar.tabHidden', { name: tab.name, index: tabs.indexOf(tab) + 1 }) : tab.name}
                style={{
                  '--tab-flavour': tab.flavour,
                  color: isActive ? tab.flavour : undefined,
                }}
              >
                {tabs.indexOf(tab) + 1}
                {tab.hidden && <Icons.EyeOff size={8} className="status-bar__tab-hidden-icon" />}
                {isActive && (
                  <span className="status-bar__tab-glow" style={{ backgroundColor: tab.flavour }} />
                )}
              </button>
            );
          })}

          {/* Show active hidden tab even when not peeking */}
          {isActiveHidden && !isPeeking && (
            <button
              className="status-bar__tab active hidden-tab"
              style={{ '--tab-flavour': activeTab.flavour, color: activeTab.flavour }}
              title={t('statusBar.tabHiddenActive', { name: activeTab.name })}
            >
              {tabs.indexOf(activeTab) + 1}
              <Icons.EyeOff size={8} className="status-bar__tab-hidden-icon" />
              <span className="status-bar__tab-glow" style={{ backgroundColor: activeTab.flavour }} />
            </button>
          )}
        </div>

        <div className="status-bar__time">
          <Clock
            format={config.clock?.format || 'H:i'}
            iconColor={config.clock?.iconColor || '#ea6962'}
            className="clock--inline"
          />
        </div>

        {config.weather?.enabled && weather && (
          <div className="status-bar__weather">
            {weather.condition === 'clear' && <Icons.Sun size={16} />}
            {weather.condition === 'clouds' && <Icons.Cloud size={16} />}
            {weather.condition === 'rain' && <Icons.CloudRain size={16} />}
            {weather.condition === 'snow' && <Icons.CloudSnow size={16} />}
            <span>{weather.temp}°{config.weather.scale}</span>
          </div>
        )}

        {config.fastlink?.enabled && (
          <a
            href={config.fastlink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="status-bar__fastlink"
            style={{ color: activeTab?.flavour }}
          >
            <FastLinkIcon size={18} />
          </a>
        )}
      </div>
    </GlassContainer>
  );
};

export default StatusBar;
