import { Sidebar } from "../../components/sidebar.js";
import { Navbar } from "../../components/navbar.js";
import { t } from '../../pages/i18n';

export function ProfileViewPage(): string {
  return `
    <div class="flex h-screen w-screen bg-gradient-to-br from-[#0A0C1E] via-[#1A1E3E] to-[#2E204C] text-gray-100 overflow-hidden font-sans antialiased">
      ${Sidebar()}
      <div class="flex-1 flex flex-col">
        ${Navbar()}

        <main class="flex-1 overflow-y-auto px-4 md:px-8 py-6 w-full custom-scrollbar">
          <div class="max-w-4xl mx-auto py-4">

            <h1 id="profile-view-title" class="text-4xl font-extrabold text-white mb-8 text-center drop-shadow-lg">👤 ${t('profile.title')}</h1>

            <div class="bg-gradient-to-br from-[#1e1e2e] to-[#2a2a3a] p-8 rounded-xl shadow-2xl border border-gray-700 flex flex-col md:flex-row items-center md:items-start gap-8">
              
              <div class="flex flex-col items-center flex-shrink-0">
                <img id="profile-view-img" 
                     src="" 
                     alt="${t('profile.profilePictureAlt')}" 
                     class="w-36 h-36 md:w-48 md:h-48 rounded-full object-cover border-4 border-purple-500 shadow-md transform transition duration-300 ease-in-out hover:scale-105" />
                <span id="profile-view-username" class="text-2xl font-bold text-pink-400 mt-4 break-words max-w-[150px] md:max-w-none text-center">${t('general.loading')}</span>
              </div>

              <div class="flex-grow text-center md:text-left space-y-4">
                <p class="text-gray-300 text-lg">
                  <span class="font-semibold text-purple-300">${t('profile.name')}:</span> <span id="profile-view-name">${t('general.loading')}</span>
                </p>
                <p class="text-gray-300 text-lg">
                  <span class="font-semibold text-purple-300">${t('profile.surname')}:</span> <span id="profile-view-surname">${t('general.loading')}</span>
                </p>
                <p class="text-gray-300 text-lg">
                  <span class="font-semibold text-purple-300">${t('profile.email')}:</span> <span id="profile-view-email">${t('general.loading')}</span>
                </p>
                <p id="2fa-view" class="text-gray-300 text-lg">
                  <span class="font-semibold text-purple-300">${t('profile.twoFAStatus')}:</span> <span id="profile-view-2fa-status" class="text-yellow-400">${t('general.loading')}</span>
                </p>

                <div class="mt-8 pt-4 border-t border-gray-700">
                  <h3 class="text-2xl font-bold text-purple-300 mb-4">📈 ${t('profile.matchStatistics')}</h3>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    <p class="text-gray-300"><span class="font-semibold text-pink-300">${t('profile.matchesPlayed')}:</span> <span id="stats-played">0</span></p>
                    <p class="text-gray-300"><span class="font-semibold text-pink-300">${t('profile.won')}:</span> <span id="stats-won">0</span></p>
                    <p class="text-gray-300"><span class="font-semibold text-pink-300">${t('profile.lost')}:</span> <span id="stats-lost">0</span></p>
                    <p class="text-gray-300"><span class="font-semibold text-pink-300">${t('profile.winRate')}:</span> <span id="stats-win-rate">0%</span></p>
                  </div>
                </div>

              </div>
            </div>
            
            <div id="profile-actions" class="mt-8 flex justify-center gap-4">
              </div>

          </div>
        </main>
      </div>
    </div>
  `;
}