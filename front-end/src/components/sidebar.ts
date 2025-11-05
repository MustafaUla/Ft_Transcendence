  import { icon } from '../utils/icon.js';

  export function Sidebar(): string {
    return `
      <aside id="main-sidebar" class="w-[80px] h-full 
                                    bg-gradient-to-br from-[#12142B] to-[#282E4D] 
                                    border-r border-purple-800/20 
                                    p-4 
                                    text-gray-200 
                                    flex flex-col items-center justify-between 
                                    shadow-2xl 
                                    ">
        
        <div class="mt-4 mb-12 flex flex-col items-center">
          <a href="#/dashboard" class="flex flex-col items-center group">
            <span class="text-3xl text-purple-400 drop-shadow-lg transition-colors duration-200 group-hover:text-pink-400">🏓</span>
          </a>
        </div>

        <nav class="flex flex-col gap-6 items-center flex-grow w-full py-4">
          
          <a href="#/dashboard" class="sidebar-nav-item" data-page="dashboard" title="Dashboard">
            ${icon('dashboard', 'w-6 h-6')}
          </a>

          <a href="#/friends" class="sidebar-nav-item" data-page="friends" title="Arkadaşlar">
            ${icon('users', 'w-6 h-6')}
          </a>

          <a href="#/messages" class="sidebar-nav-item" data-page="messages" title="Mesajlar">
            ${icon('messageSquare', 'w-6 h-6')}
          </a>
          
        </nav>

        <div class="mt-auto mb-4 w-full flex flex-col items-center gap-4">
          
          <div id="sidebar-profile-card" class="relative w-12 h-12 rounded-full overflow-hidden border-2 border-purple-500 shadow-lg cursor-pointer group">
            <a href="#/profile" class="sidebar-nav-item !p-0" data-page="profile" title="Profil">
            <img id="sidebar-profile-img" src="" alt="Profil Resmi" 
                class="w-full h-full object-cover transition-transform duration-200 group-hover:scale-110" />
          </div>
          <span id="sidebar-username" class="text-xs text-gray-400 hidden"></span> 
          <a href="#/settings" class="sidebar-nav-item !p-0" data-page="settings" title="Ayarlar">
            ${icon('settings', 'w-6 h-6')}
          </a>
          <button id="sidebar-logout-btn" class="sidebar-nav-item !p-0" title="Çıkış Yap">
            ${icon('LogOut', 'w-6 h-6 text-red-400')}
          </button>

        </div>
      </aside>
    `;
  }