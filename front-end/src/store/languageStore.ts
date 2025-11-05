export type Language = 'tr' | 'en' | 'de' | 'fr';

const LANGUAGE_KEY = 'selectedLanguage';

let currentLanguage: Language = 'tr';

export function initLanguage(): void {
  const saved = localStorage.getItem(LANGUAGE_KEY);
  if (saved && ['tr', 'en', 'de', 'fr'].includes(saved)) {
    currentLanguage = saved as Language;
  }
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
  localStorage.setItem(LANGUAGE_KEY, lang);
}

initLanguage();
