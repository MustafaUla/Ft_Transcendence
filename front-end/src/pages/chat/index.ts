import { Sidebar } from "../../components/sidebar.js";
import { Navbar } from "../../components/navbar.js";
import { t } from '../../pages/i18n';

export function MessagePage(): string {
  return `
    <div class="flex h-screen w-screen text-white bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] overflow-hidden">
      <div>
        ${Sidebar()}
      </div>

      <div class="flex-1 flex flex-col">
        ${Navbar()}

        <div class="flex flex-1 overflow-hidden">
          <aside class="w-72 border-r border-purple-800/30 bg-[#1a1a2e] p-4 flex flex-col">
            <h2 class="text-xl font-bold text-purple-400 mb-4">💬 ${t('messages.chatsTitle')}</h2>
            <div id="chat-list" class="flex flex-col gap-3 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/40"></div>
          </aside>

          <section class="flex-1 flex flex-col bg-[#1e1e2e]">
            <header class="h-16 px-6 flex items-center justify-between border-b border-purple-800/20 bg-[#2a2a3b]">
            <div class="flex items-center gap-2">
                <div id="chat-username" class="font-bold text-lg text-purple-300"></div>
                <div id="online-status" class="w-2 h-2 rounded-full bg-gray-500" hidden></div>
            </div>

            <div id="game-invite-box">
                <button id="game-invite-button" class="bg-purple-700 text-white px-4 py-2 rounded-lg shadow-md hover:bg-purple-600 transition">
                ${t('messages.gameInviteButton')}
                </button>
            </div>
            </header>

            <div id="chat-messages" class="flex-1 p-6 overflow-y-auto flex flex-col gap-4"></div>

            <form id="message-form" class="flex items-center gap-4 border-t border-purple-800/20 p-4 bg-[#2a2a3b]">
              <input
                type="text"
                placeholder="${t('messages.inputPlaceholder')}"
                class="flex-1 bg-[#1e1e2e] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-purple-400 text-sm"
              />
              <button
                type="submit"
                class="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-white font-semibold text-sm transition"
              >
                ${t('messages.sendButton')}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>`
}