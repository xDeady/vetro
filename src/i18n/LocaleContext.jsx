import React, { createContext, useContext, useMemo } from 'react';
import en from './en';
import { BUILT_IN } from './localeData';

function mergeDeep(base, override) {
  const result = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      result[key] = mergeDeep(base[key] || {}, val);
    } else {
      result[key] = val;
    }
  }
  return result;
}

const LocaleContext = createContext({ t: key => key, language: 'en' });

export function LocaleProvider({ children, config }) {
  const lang = config?.locale?.language || 'en';
  const customTranslations = config?.locale?.customTranslations ?? null;

  const value = useMemo(() => {
    // Partial locales fall back to English for missing keys
    const base = lang === 'en' ? en : mergeDeep(en, BUILT_IN[lang] || {});
    const translations =
      lang === 'custom' && customTranslations
        ? mergeDeep(en, customTranslations)
        : base;

    const t = (key, vars = {}) => {
      const parts = key.split('.');
      let val = translations;
      for (const part of parts) {
        val = val?.[part];
        if (val === undefined) return key;
      }
      if (typeof val !== 'string') return key;
      return Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), val);
    };

    return { t, language: lang };
  }, [lang, customTranslations]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
