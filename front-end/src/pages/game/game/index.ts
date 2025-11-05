import { t } from '../../i18n';

export function Game(): string {
  return `
    <div class="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white">
      
      <div class="flex-1 flex flex-col">
        
        <main class="flex-1 overflow-y-auto px-8 py-6 w-full flex flex-col items-center justify-center">
          <div id="scoreHeader" class="flex justify-between items-center w-full max-w-4xl mb-6" style="display: none;">
            <div class="text-2xl font-bold text-blue-400">
              <span id="p1Score">${t('game.player1')}: 0</span>
            </div>
            <div class="text-2xl font-bold text-red-400">
              <span id="p2Score">${t('game.player2')}: 0</span>
            </div>
          </div>

          <div id="status" class="text-xl text-yellow-400 mb-6 text-center" style="display: none;">
            ${t('game.connecting')}
          </div>

          <canvas id="pong" width="800" height="400"
              class="rounded-lg shadow-2xl bg-black"
              style="display: none;">
          </canvas>

          <button id="backToDashboard" 
                  class="mt-6 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg 
                         transition duration-300 ease-in-out" 
                  onclick="window.location.hash='#/dashboard'; location.reload();">
            ← ${t('game.backToDashboard')}
          </button>
        </main>
      </div>
    </div>
  `;
}