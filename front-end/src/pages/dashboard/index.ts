import { Sidebar } from "../../components/sidebar.js";
import { Navbar } from "../../components/navbar.js";
import { t } from '../i18n';

export function DashboardPage(): string {
  return `
    <div class="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      <div>
        ${Sidebar()}
      </div>
      <div class="flex-1 flex flex-col">
        ${Navbar()}

        <main class="flex-1 overflow-y-auto px-8 py-6 w-full">
          <div class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4   gap-8 p-4">

            <div class="bg-gradient-to-br from-[#1e1e2e] to-[#2a2a3a] rounded-xl border-2 border-purple-500/30 p-8 flex flex-col items-center justify-center 
                        shadow-lg hover:shadow-xl hover:shadow-purple-500/40 
                        transform hover:scale-105 transition-all duration-300 ease-in-out">
              <h3 class="text-4xl font-extrabold text-purple-300 mb-4 tracking-tight">${t('dashboard.aiGame')}</h3>
              <p class="text-purple-200 text-lg mb-6 leading-relaxed">${t('dashboard.aiGameDesc')}</p>
              <a href="#/ai" class="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 
                                    text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg 
                                    transform hover:scale-105 transition duration-300 ease-in-out">
                ${t('dashboard.startGame')}
              </a>
            </div>

            <div class="bg-gradient-to-br from-[#1e1e2e] to-[#2a2a3a] rounded-xl border-2 border-purple-500/30 p-8 flex flex-col items-center justify-center 
                        shadow-lg hover:shadow-xl hover:shadow-purple-500/40 
                        transform hover:scale-105 transition-all duration-300 ease-in-out">
              <h3 class="text-4xl font-extrabold text-purple-300 mb-4 tracking-tight">${t('dashboard.localGame')}</h3>
              <p class="text-purple-200 text-lg mb-6 leading-relaxed">${t('dashboard.localGameDesc')}</p>
              <a href="#/localgame" class="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 
                                          text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg 
                                          transform hover:scale-105 transition duration-300 ease-in-out">
                ${t('dashboard.startGame')}
              </a>
            </div>

            <div class="bg-gradient-to-br from-[#1e1e2e] to-[#2a2a3a] rounded-xl border-2 border-pink-500/30 p-8 flex flex-col items-center justify-center 
                        shadow-lg hover:shadow-xl hover:shadow-pink-500/40 
                        transform hover:scale-105 transition-all duration-300 ease-in-out">
              <h3 class="text-4xl font-extrabold text-pink-300 mb-4 tracking-tight">${t('dashboard.multiplayer')}</h3>
              <p class="text-purple-200 text-lg mb-6 leading-relaxed">${t('dashboard.multiplayerDesc')}</p>
              <a href="#/multiplayer" class="bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-700 hover:to-red-700 
                                            text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg 
                                            transform hover:scale-105 transition duration-300 ease-in-out">
                ${t('dashboard.findMatch')}
              </a>
            </div>

            <div class="bg-gradient-to-br from-[#1e1e2e] to-[#2a2a3a] rounded-xl border-2 border-yellow-500/30 p-8 flex flex-col items-center justify-center 
                        shadow-lg hover:shadow-xl hover:shadow-yellow-500/40 
                        transform hover:scale-105 transition-all duration-300 ease-in-out">
              <h3 class="text-4xl font-extrabold text-yellow-300 mb-4 tracking-tight">${t('dashboard.tournament')}</h3>
              <p class="text-purple-200 text-lg mb-6 leading-relaxed">${t('dashboard.tournamentDesc')}</p>
              <a href="#/local-tournament" class="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 
                                            text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg 
                                            transform hover:scale-105 transition duration-300 ease-in-out">
                ${t('dashboard.createTournament')}
              </a>
            </div>
          </div>

          <div class="bg-[#1e1e2e] rounded-xl border-2 border-green-500/30 p-6 shadow-md text-white max-w-6xl mx-auto mt-8">
            <h3 class="text-2xl font-bold text-green-400 mb-4 text-center">${t('dashboard.friendsStatus')}</h3>
            <ul id="friends-list" class="space-y-4 max-h-48 overflow-y-auto"></ul>
          </div>

          <div class="bg-[#1e1e2e] rounded-xl border border-purple-500/20 p-6 shadow-xl mt-8 max-w-6xl mx-auto overflow-x-auto">
            <h3 class="text-2xl font-bold text-purple-300 mb-4 text-center">${t('dashboard.recentMatches')}</h3>
            <div id="recent-matches-loading" class="text-center text-purple-300">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400 mx-auto"></div>
              <p class="mt-2">${t('dashboard.loadingMatches')}</p>
            </div>
            <div id="recent-matches-content" class="hidden">
              <table class="min-w-full text-sm text-purple-200">
                <thead>
                  <tr class="text-left border-b border-purple-500/20">
                    <th class="py-3 px-4">${t('table.opponent')}</th>
                    <th class="py-3 px-4">${t('table.mode')}</th>
                    <th class="py-3 px-4">${t('table.score')}</th>
                    <th class="py-3 px-4">${t('table.result')}</th>
                    <th class="py-3 px-4">${t('table.date')}</th>
                  </tr>
                </thead>
                <tbody id="recent-matches-tbody">
                  </tbody>
              </table>
            </div>
            <div id="recent-matches-empty" class="hidden text-center text-purple-300 py-8">
              <p>${t('dashboard.noMatches')}</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;
}