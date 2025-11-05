import { tr } from './languages/tr.js';
import { en } from './languages/en.js';
import { de } from './languages/de.js';
import { fr } from './languages/fr.js';
import { getLanguage, setLanguage } from '../../store/languageStore';

export type Language = 'tr' | 'en' | 'de' | 'fr';

const translations = {
  tr,
  en,
  de,
  fr
};

export function t(key: string): string {
  const currentLang = getLanguage();
  const keys = key.split('.');
  
  let value: any = translations[currentLang as keyof typeof translations];
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      value = translations.tr;
      for (const fallbackKey of keys) {
        if (value && typeof value === 'object' && fallbackKey in value) {
          value = value[fallbackKey];
        } else {
          return key;
        }
      }
      break;
    }
  }
  
  return typeof value === 'string' ? value : key;
}

export function changeLanguage(lang: Language): void {
  setLanguage(lang);
  window.location.reload();
}

export function getCurrentLanguage(): Language {
  return getLanguage();
}

export { getLanguage, setLanguage };
