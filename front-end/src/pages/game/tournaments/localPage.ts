import { Sidebar } from "../../../components/sidebar.js"
import { Navbar } from "../../../components/navbar.js";
import { t } from "../../i18n";

export function LocalTournamentPage(): string {
  return `
    <div class="flex h-screen w-screen text-white bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] overflow-hidden">
      <div>
        ${Sidebar()}
      </div>

      <div class="flex-1 flex flex-col">
        ${Navbar()}

        <main class="flex-1 overflow-y-auto p-8 max-w-6xl mx-auto">
          <h2 class="text-3xl font-bold text-yellow-300 mb-8 text-center">🏆 ${t('tournament.localTournament')}</h2>

          <div id="tournament-setup" class="bg-[#1e1e2e] rounded-xl border-2 border-yellow-500/30 p-8 shadow-lg mb-8">
            <h3 class="text-2xl font-bold text-yellow-300 mb-6 text-center">${t('tournament.playerSetup')}</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-4">
                <div>
                  <label class="block text-yellow-200 text-sm font-bold mb-2">${t('tournament.player')} 1</label>
                  <input type="text" id="player1" placeholder="${t('tournament.enterName')}" 
                         class="w-full px-4 py-3 bg-[#2a2a3b] border border-yellow-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20">
                </div>
                <div>
                  <label class="block text-yellow-200 text-sm font-bold mb-2">${t('tournament.player')} 2</label>
                  <input type="text" id="player2" placeholder="${t('tournament.enterName')}" 
                         class="w-full px-4 py-3 bg-[#2a2a3b] border border-yellow-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20">
                </div>
              </div>
              
              <div class="space-y-4">
                <div>
                  <label class="block text-yellow-200 text-sm font-bold mb-2">${t('tournament.player')} 3</label>
                  <input type="text" id="player3" placeholder="${t('tournament.enterName')}" 
                         class="w-full px-4 py-3 bg-[#2a2a3b] border border-yellow-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20">
                </div>
                <div>
                  <label class="block text-yellow-200 text-sm font-bold mb-2">${t('tournament.player')} 4</label>
                  <input type="text" id="player4" placeholder="${t('tournament.enterName')}" 
                         class="w-full px-4 py-3 bg-[#2a2a3b] border border-yellow-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20">
                </div>
              </div>
            </div>

            <div class="text-center mt-8">
              <button id="start-tournament" class="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 
                                                   text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg 
                                                   transform hover:scale-105 transition duration-300 ease-in-out">
                ${t('tournament.startTournament')}
              </button>
            </div>
          </div>

          <div id="tournament-bracket" class="hidden">
            <div class="bg-[#1e1e2e] rounded-xl border-2 border-yellow-500/30 p-8 shadow-lg">
              <h3 class="text-2xl font-bold text-yellow-300 mb-6 text-center">${t('tournament.currentMatch')}</h3>
              
              <div class="mb-12">
                <h4 class="text-xl font-bold text-yellow-200 mb-6 text-center">${t('tournament.semifinals')}</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div class="bg-[#2a2a3b] rounded-lg p-6 border border-yellow-500/20">
                    <h5 class="text-lg font-bold text-yellow-300 mb-4 text-center">${t('tournament.match')} 1</h5>
                    <div class="flex justify-between items-center mb-4">
                      <span id="match1-player1" class="text-white font-semibold">-</span>
                      <span class="text-yellow-300 font-bold">${t('tournament.vs')}</span>
                      <span id="match1-player2" class="text-white font-semibold">-</span>
                    </div>
                    <div class="text-center">
                      <button id="play-match1" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition disabled:bg-gray-600 disabled:cursor-not-allowed">
                        ${t('tournament.play')}
                      </button>
                    </div>
                    <div id="match1-result" class="hidden mt-4 text-center">
                      <span class="text-green-400 font-bold">${t('game.winner')}: <span id="match1-winner">-</span></span>
                    </div>
                  </div>

                  <div class="bg-[#2a2a3b] rounded-lg p-6 border border-yellow-500/20">
                    <h5 class="text-lg font-bold text-yellow-300 mb-4 text-center">${t('tournament.match')} 2</h5>
                    <div class="flex justify-between items-center mb-4">
                      <span id="match2-player1" class="text-white font-semibold">-</span>
                      <span class="text-yellow-300 font-bold">${t('tournament.vs')}</span>
                      <span id="match2-player2" class="text-white font-semibold">-</span>
                    </div>
                    <div class="text-center">
                      <button id="play-match2" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition disabled:bg-gray-600 disabled:cursor-not-allowed">
                        ${t('tournament.play')}
                      </button>
                    </div>
                    <div id="match2-result" class="hidden mt-4 text-center">
                      <span class="text-green-400 font-bold">${t('game.winner')}: <span id="match2-winner">-</span></span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mb-8">
                <h4 class="text-xl font-bold text-yellow-200 mb-6 text-center">${t('tournament.final')}</h4>
                <div class="max-w-md mx-auto">
                  <div class="bg-[#2a2a3b] rounded-lg p-6 border-2 border-yellow-500/40">
                    <h5 class="text-lg font-bold text-yellow-300 mb-4 text-center">${t('tournament.final')} ${t('tournament.match')}</h5>
                    <div class="flex justify-between items-center mb-4">
                      <span id="final-player1" class="text-white font-semibold">-</span>
                      <span class="text-yellow-300 font-bold">${t('tournament.vs')}</span>
                      <span id="final-player2" class="text-white font-semibold">-</span>
                    </div>
                    <div class="text-center">
                      <button id="play-final" class="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 rounded-lg transition disabled:bg-gray-600 disabled:cursor-not-allowed" disabled>
                        ${t('tournament.play')} ${t('tournament.final')}
                      </button>
                    </div>
                    <div id="final-result" class="hidden mt-4 text-center">
                      <span class="text-yellow-400 font-bold text-xl">🏆 ${t('tournament.champion')}: <span id="final-winner">-</span></span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="text-center">
                <button id="new-tournament" class="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 
                                                   text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg 
                                                   transform hover:scale-105 transition duration-300 ease-in-out">
                  ${t('tournament.newTournament')}
                </button>
              </div>
            </div>
          </div>

          <div id="game-area" class="hidden">
            <div class="bg-[#1e1e2e] rounded-xl border-2 border-green-500/30 p-8 shadow-lg">
              <div id="scoreHeader" class="flex justify-between items-center mb-6 px-8">
                <div class="text-center">
                  <h3 id="p1Score" class="text-2xl font-bold text-green-300">${t('game.player1')}: 0</h3>
                </div>
                <div class="text-center">
                  <h3 id="p2Score" class="text-2xl font-bold text-green-300">${t('game.player2')}: 0</h3>
                </div>
              </div>

              <div id="status" class="text-center mb-6">
                <p class="text-green-200 text-lg">
                  <span id="current-match-players">-</span>
                </p>
              </div>
              
              <div class="flex justify-center">
                <canvas id="pong" width="800" height="400" class="border-2 border-green-500/50 rounded-lg bg-black"></canvas>
              </div>
              
              <div class="text-center mt-6">
                <p class="text-green-200 mb-2">${t('tournament.controls')}:</p>
                <p class="text-sm text-green-300">Sol Oyuncu: ${t('tournament.wsKeys')} | Sağ Oyuncu: ${t('tournament.arrowKeys')}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;
}