import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import translations from '../data/translations';

const LanguageContext = createContext();

const LANGS = [
  { code: 'fr', label: 'Français', flag: 'https://flagcdn.com/w40/fr.png' },
  { code: 'en', label: 'English', flag: 'https://flagcdn.com/w40/gb.png' },
  { code: 'ar', label: 'العربية', flag: 'https://flagcdn.com/w40/ma.png' },
];

export { LANGS };

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem('bel_lang') || 'fr';
  });

  const setLang = useCallback((l) => {
    setLangState(l);
    localStorage.setItem('bel_lang', l);
  }, []);

  useEffect(() => {
    document.documentElement.dir = translations[lang]?.direction || 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((path, ...args) => {
    const keys = path.split('.');
    let val = translations[lang];
    for (const k of keys) {
      if (val == null) break;
      val = val[k];
    }
    if (val == null) {
      // fallback to fr
      let fb = translations['fr'];
      for (const k of keys) {
        if (fb == null) break;
        fb = fb[k];
      }
      val = fb;
    }
    if (typeof val === 'string' && args.length > 0) {
      return val.replace(/\{(\d+)\}/g, (_, i) => args[parseInt(i)] ?? '');
    }
    return val ?? '';
  }, [lang]);

  // Translate a voyage object (titre, description, destination, categorie)
  const tv = useCallback((sejour) => {
    if (!sejour) return sejour;
    const v = translations[lang]?.voyages?.[sejour.destination];
    const cat = translations[lang]?.categories?.[sejour.categorie] || sejour.categorie;
    if (!v) {
      const vfr = translations['fr']?.voyages?.[sejour.destination];
      const catFr = translations['fr']?.categories?.[sejour.categorie] || sejour.categorie;
      if (!vfr) return { ...sejour, categorie: catFr };
      return { ...sejour, titre: vfr.titre, description: vfr.desc, destination: vfr.dest, categorie: catFr };
    }
    return { ...sejour, titre: v.titre, description: v.desc, destination: v.dest, categorie: cat };
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, tv, LANGS }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}
