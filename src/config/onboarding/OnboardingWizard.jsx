import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useLocale } from '../../i18n/LocaleContext';
import { LANGUAGE_NAMES } from '../../i18n/localeData';
import CustomSelect from '../../components/ui/CustomSelect';
import GlassContainer from '../../components/layout/GlassContainer';
import ThemePicker from './ThemePicker';
import WidgetPicker from './WidgetPicker';
import { applyTheme } from '../themes/presets';
import defaultConfig from '../userconfig';
import './OnboardingWizard.css';

const STEPS = ['theme', 'widgets', 'done'];

export default function OnboardingWizard({
  onComplete,
  initialLanguage = defaultConfig.locale.language,
  initialTheme = defaultConfig.theme.preset,
}) {
  const { t } = useLocale();
  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState(initialLanguage);
  const [themePreset, setThemePreset] = useState(initialTheme);
  const [enabled, setEnabled] = useState(['todo', 'quote']);
  const [mode, setMode] = useState('intabs');

  const pickTheme = (id) => {
    setThemePreset(id);
    applyTheme(id); // live preview
  };

  const finish = () => {
    onComplete({ language, themePreset, enabled, mode });
  };

  return (
    <div className="onboarding-overlay">
      <GlassContainer className="onboarding">
        <div className="onboarding__progress">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={`onboarding__progress-dot ${i <= step ? 'onboarding__progress-dot--active' : ''}`}
            />
          ))}
        </div>

        {step === 0 && (
          <div className="onboarding__step">
            <h2 className="onboarding__title">{t('onboarding.welcome')}</h2>
            <p className="onboarding__text">{t('onboarding.intro')}</p>

            <label className="onboarding__label">{t('onboarding.language')}</label>
            <CustomSelect
              value={language}
              onChange={setLanguage}
              options={Object.entries(LANGUAGE_NAMES).map(([code, name]) => ({ value: code, label: name }))}
            />

            <label className="onboarding__label">{t('onboarding.theme')}</label>
            <ThemePicker value={themePreset} onChange={pickTheme} />
          </div>
        )}

        {step === 1 && (
          <div className="onboarding__step">
            <h2 className="onboarding__title">{t('onboarding.widgetsTitle')}</h2>
            <p className="onboarding__text">{t('onboarding.widgetsIntro')}</p>
            <WidgetPicker enabled={enabled} onChange={setEnabled} />

            <label className="onboarding__label">{t('settings.widgets.mode')}</label>
            <CustomSelect
              value={mode}
              onChange={setMode}
              options={[
                { value: 'intabs',      label: t('settings.widgets.modeInTabs') },
                { value: 'sidebar',     label: t('settings.widgets.modeSidebar') },
                { value: 'dashboard',   label: t('settings.widgets.modeDashboard') },
                { value: 'tabaswidget', label: t('settings.widgets.modeTabAsWidget') },
              ]}
            />
          </div>
        )}

        {step === 2 && (
          <div className="onboarding__step onboarding__step--center">
            <Check size={40} style={{ color: 'var(--flavour-5)' }} />
            <h2 className="onboarding__title">{t('onboarding.doneTitle')}</h2>
            <p className="onboarding__text">{t('onboarding.doneText')}</p>
          </div>
        )}

        <div className="onboarding__nav">
          <button
            className="wg-btn"
            disabled={step === 0}
            onClick={() => setStep(s => Math.max(0, s - 1))}
          >
            <ChevronLeft size={14} /> {t('onboarding.back')}
          </button>
          {step < STEPS.length - 1 ? (
            <button className="wg-btn wg-btn--accent" onClick={() => setStep(s => s + 1)}>
              {t('onboarding.next')} <ChevronRight size={14} />
            </button>
          ) : (
            <button className="wg-btn wg-btn--accent" onClick={finish}>
              <Check size={14} /> {t('onboarding.start')}
            </button>
          )}
        </div>
      </GlassContainer>
    </div>
  );
}
