import {getCurrentLanguage, type Language } from '../pages/i18n';
import { t } from '../pages/i18n';

export function Navbar(): string {
  const currentLang = getCurrentLanguage();

  const languageSelectorHTML = `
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
         <span>${t('language.tr')}</span>
         ${currentLang === 'tr' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
       </button>
       <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="en">
         <span class="mr-3">🇺🇸</span>
         <span>${t('language.en')}</span>
         ${currentLang === 'en' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
       </button>
       <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="de">
         <span class="mr-3">🇩🇪</span>
         <span>${t('language.de')}</span>
         ${currentLang === 'de' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
       </button>
       <button class="language-option w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-[#2a2a3a] hover:text-purple-100 transition-colors duration-150 flex items-center" data-lang="fr">
         <span class="mr-3">🇫🇷</span>
         <span>${t('language.fr')}</span>
         ${currentLang === 'fr' ? '<span class="ml-auto text-purple-400">✓</span>' : ''}
       </button>
      </div>
    </div>
   </div>
  `;

  return `
    <header class="w-full h-16 
                    bg-gradient-to-r from-[#1A1E3E] to-[#2E204C] 
                    border-b border-gray-700 
                    flex items-center justify-between px-6 
                    text-gray-100 shadow-xl z-10">
      <div class="text-2xl font-extrabold text-purple-400 drop-shadow-md">🏓 PongZone</div>
      
      <div class="relative flex items-center gap-6">
        <div class="relative">
          <input
            id="search-input"
            type="text"
            placeholder="${t('navbar.search_placeholder')}"
            class="bg-[#2A3150] text-gray-100 px-4 py-2 rounded-lg text-base 
                   placeholder-gray-400 
                   focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent 
                   border border-gray-600 
                   transition duration-200 ease-in-out shadow-md"
          />
          
          <div id="search-results-dropdown" class="absolute hidden top-full mt-2 w-64 
                                                  bg-gradient-to-br from-[#2A3150] to-[#3A4060] 
                                                  rounded-lg shadow-xl overflow-hidden 
                                                  border border-purple-600/50 
                                                  z-50 
                                                  transform origin-top opacity-0 transition-all duration-200 ease-out">
            <div id="search-results-list" class="py-2">
              <p class="px-4 py-2 text-sm text-gray-400">${t('navbar.no_results')}</p>
            </div>
          </div>
        </div>

        ${languageSelectorHTML}

      </div>
    </header>
  `;
}

function getFlagEmoji(lang: Language): string {
 const flags = {
   tr: '🇹🇷',
   en: '🇺🇸',
   de: '🇩🇪',
   fr: '🇫🇷'
 };
 return flags[lang] || '🌐';
}

function getLanguageName(lang: Language): string {
 const names = {
   tr: t('language.tr'),
   en: t('language.en'),
   de: t('language.de'),
   fr: t('language.fr')
 };
 return names[lang] || lang.toUpperCase();
}