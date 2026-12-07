import React, { useRef, useEffect } from 'react';
import * as Icons from 'lucide-react';
import { useLocale } from '../../i18n/LocaleContext';
import './TabCard.css';

const TabCard = ({ tab, isActive, extraContent, widgetContent, dashboardContent }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    if (isActive && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActive]);

  // Проверяем наличие tab перед рендерингом
  const { t } = useLocale();
  if (!tab) return null;
  if (!isActive) return null;

  // Функция для безопасного получения иконки
  const getIcon = (iconName) => {
    return Icons[iconName] || Icons.Link;
  };

  // Проверяем наличие categories
  const categories = tab.categories || [];

  return (
    <div className="tab-card" ref={cardRef}>
      {/* Левая часть с GIF и названием */}
      <div
        className="tab-card__banner"
        style={{ backgroundImage: `url(${tab.background_url || ''})` }}
      >
        <div className="tab-card__banner-overlay" />
        <div className="tab-card__banner-text">
          {tab.name || 'tab'}
        </div>
        <div
          className="tab-card__banner-accent"
          style={{ backgroundColor: tab.flavour || '#7daea3' }}
        />
      </div>

      {/* Правая часть с категориями и ссылками */}
      <div className={`tab-card__content${extraContent ? ' tab-card__content--with-widgets' : ''}`}>
        {tab.isDashboard && dashboardContent
          ? dashboardContent
          : tab.widgetId && widgetContent && isActive
          ? widgetContent
          : categories.length > 0
          ? categories.map((category, catIndex) => (
            <div key={catIndex} className="tab-card__category">
              <h3 className="tab-card__category-title">{category.name || 'Category'}</h3>
              <div className="tab-card__links">
                {(category.links || []).map((link, linkIndex) => {
                  const IconComponent = getIcon(link.icon);
                  return (
                    <a
                      key={linkIndex}
                      href={link.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tab-card__link"
                      title={link.fullName || link.name}
                    >
                      <div className="tab-card__link-icon-wrapper">
                        <IconComponent
                          size={24}
                          style={{ color: link.iconColor || '#ffffff' }}
                        />
                      </div>
                      <span className="tab-card__link-name">{link.name || 'link'}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))
          : (
            <div className="tab-card__empty">{t('tabCard.noLinks')}</div>
          )}
        {extraContent}
      </div>
    </div>
  );
};

export default TabCard;