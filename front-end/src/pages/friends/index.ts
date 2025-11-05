import { Sidebar } from "../../components/sidebar.js";
import { Navbar } from "../../components/navbar.js";
import { t } from '../../pages/i18n';

export function FriendsPage(): string {
  return `
    <div class="flex h-screen w-screen text-white bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] overflow-hidden">
      <div>
        ${Sidebar()}
      </div>

      <div class="flex-1 flex flex-col">
        ${Navbar()}

        <div class="flex flex-1 overflow-hidden">
          <aside class="w-80 border-r border-purple-800/30 bg-[#1a1a2e] p-4 flex flex-col">
            <h2 class="text-xl font-bold text-purple-400 mb-4">👥 ${t('friends.requestsTitle')}</h2>
            <div id="friend-requests" class="flex flex-col gap-3 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/40 mb-6">
            </div>

            <h2 class="text-xl font-bold text-purple-400 mb-4">✅ ${t('friends.friendsTitle')}</h2>
            <div id="friends-list" class="flex flex-col gap-3 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/40 mb-6">
              </div>

            <h2 class="text-xl font-bold text-purple-400 mb-4">🚫 ${t('friends.blockedTitle')}</h2>
            <div id="block-list" class="flex flex-col gap-3 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/40">
              </div>
          </aside>

          <section class="flex-1 flex flex-col bg-[#1e1e2e] p-6">
            <header class="h-16 mb-4 px-2 flex items-center justify-between border-b border-purple-800/20 bg-[#2a2a3b] rounded-t-lg">
              <div id="detail-header" class="font-bold text-lg text-purple-300">${t('friends.requestsTitle')}</div>
            </header>

            <div id="detail-content" class="flex-1 text-gray-300 overflow-y-auto">
              </div>
          </section>
        </div>
      </div>
    </div>
  `;
}