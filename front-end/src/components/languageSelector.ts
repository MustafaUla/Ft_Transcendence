import { changeLanguage, getCurrentLanguage, type Language } from '../pages/i18n/index'

export function LanguageSelector(): string {
  const currentLang = getCurrentLanguage();
  
  return `
    <div class="relative inline-block text-left">
      <button id="language-selector-btn" class="inline-flex items-center px-3 py-2 border border-purple-500/30 rounded-md bg-[#1e1e2e] text-purple-200 hover:bg-[#2a2a3a] hover:border-purple-400/50 transition-all duration-200">
        <span class="mr-2">${getFlagEmoji(currentLang)}</span>
        <span class="text-sm font-medium">${getLanguageName(currentLang)}</span>
        <svg class="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>
      
      <div id="language-dropdown" class="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-[#1e1e2e] border border-purple-500/30 z-50">
        <div class="py-1">
          <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="tr">
            <span class="mr-3">🇹🇷</span>
            <span>Türkçe</span>
            ${currentLang === 'tr' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
          </button>
          <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="en">
            <span class="mr-3">🇺🇸</span>
            <span>English</span>
            ${currentLang === 'en' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
          </button>
          <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="de">
            <span class="mr-3">🇩🇪</span>
            <span>Deutsch</span>
            ${currentLang === 'de' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
          </button>
          <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="fr">
            <span class="mr-3">🇫🇷</span>
            <span>Français</span>
            ${currentLang === 'fr' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
          </button>
        </div>
      </div>
    </div>
  `;
}

function getFlagEmoji(lang: Language): string {
  const flags = {
    tr: '🇹🇷',
    en: '🇺🇸',
    de: '🇩🇪',
    fr: '🇫🇷'
  };
  return flags[lang];
}

function getLanguageName(lang: Language): string {
  const names = {
    tr: 'TR',
    en: 'EN',
    de: 'DE',
    fr: 'FR'
  };
  return names[lang];
}

export function initLanguageSelector(): void {
  document.addEventListener('click', (e) => {
    const btn = document.getElementById('language-selector-btn');
    const dropdown = document.getElementById('language-dropdown');
    
    if (btn && dropdown) {
      if (btn.contains(e.target as Node)) {
        dropdown.classList.toggle('hidden');
      } else if (!dropdown.contains(e.target as Node)) {
        dropdown.classList.add('hidden');
      }
    }
  });

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('language-option') || target.closest('.language-option')) {
      const option = target.classList.contains('language-option') ? target : target.closest('.language-option');
      const lang = option?.getAttribute('data-lang') as Language;
      
      if (lang) {
        changeLanguage(lang);
      }
    }
  });
}
