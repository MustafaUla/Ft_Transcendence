import { authFetch } from "./authFetch";
import { snackbar } from "./snackbar";
import { bufferToBase64 } from "./convertImg";
import { changeLanguage, type Language } from '../pages/i18n';
import { Navbar } from "../components/navbar";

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
    const option = target.closest('.language-option');
    
    if (option) {
      const lang = option.getAttribute('data-lang') as Language;
      
      if (lang) {
        changeLanguage(lang);
        const navbarContainer = document.querySelector('header');
        if (navbarContainer) {
          navbarContainer.outerHTML = Navbar();
          initLanguageSelector(); 
        }
      }
    }
  });
}
let onlineUserIds = new Set<number>();

async function fetchOnlineUsers() {
  try {
    const res = await authFetch("/api/online-users");
    if (!res.ok) return;

    const data = await res.json();
    onlineUserIds = new Set(data.users.map((id: string) => Number(id)));
  }catch (err: any) {
      snackbar.error(` ${err.message || 'Ağ hatası.'}`);
    }
}


async function searchPlayers(query: string) {
    const searchResultsDropdown = document.getElementById('search-results-dropdown');
    const searchResultsList = document.getElementById('search-results-list');

    if (!searchResultsDropdown || !searchResultsList) return;

    if (query.length < 2) {
        searchResultsDropdown.classList.add('hidden', 'opacity-0', 'scale-95');
        return;
    }

    searchResultsDropdown.classList.remove('hidden');
    requestAnimationFrame(() => {
        searchResultsDropdown.classList.remove('opacity-0', 'scale-95');
        searchResultsDropdown.classList.add('opacity-100', 'scale-100');
    });

    searchResultsList.innerHTML = '<p class="px-4 py-2 text-sm text-gray-400">Aranıyor...</p>';

    const token = localStorage.getItem("token");

    try {
        await fetchOnlineUsers();

        const response = await authFetch(`/api/search?prefix=${encodeURIComponent(query)}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Cache-Control": "no-cache, no-store, must-revalidate"
            }
        });

        if (!response.ok) {
            searchResultsList.innerHTML = `<p class="px-4 py-2 text-sm text-red-400"> User not found</p>`;
            return;
        }
        interface UserSearchFrontend {
            id: number;
            username: string;
            photo: Blob;
        }
        const results: UserSearchFrontend[] = await response.json(); 

        searchResultsList.innerHTML = '';

        if (results && results.length > 0) {
            const playerItemsPromises = results.map(async (player) => {
                const playerItem = document.createElement('a');
                playerItem.href = `#/profile/${player.id}`;
                playerItem.className = `flex items-center gap-3 px-4 py-2 text-sm text-gray-200 hover:bg-purple-700 hover:text-white transition duration-150`;
                
                let profilePhotoUrl = '';
                if (player.photo) {
                    try {
                        profilePhotoUrl = bufferToBase64(player?.photo);
                    } catch (e) {
                        console.error("Error creating URL from Blob:", e);
                        snackbar.warning(`Profil fotoğrafı yüklenemedi: ${player.username}`);
                    }
                }
                const isOnline = onlineUserIds.has(player.id);

                const statusDot = `<span class="inline-block w-3 h-3 rounded-full mr-2" style="background-color: ${isOnline ? '#22c55e' : '#ca0606'};"></span>`;

                playerItem.innerHTML = `
                    ${statusDot}
                    <img src="${profilePhotoUrl}" 
                         alt="${player.username}" class="w-8 h-8 rounded-full object-cover border border-purple-500">
                    <span>${player.username}</span>
                `;
                playerItem.addEventListener('click', () => {
                    (document.getElementById('search-input') as HTMLInputElement).value = '';
                    searchResultsDropdown.classList.add('hidden', 'opacity-0', 'scale-95');
                    if (profilePhotoUrl.startsWith('blob:')) {
                        URL.revokeObjectURL(profilePhotoUrl);
                    }
                });
                return playerItem;
            });

            const playerItems = await Promise.all(playerItemsPromises);
            playerItems.forEach(item => searchResultsList.appendChild(item));

        } else {
            searchResultsList.innerHTML = '<p class="px-4 py-2 text-sm text-gray-400">Sonuç bulunamadı.</p>';
        }

    } catch (error: any) {
        console.error("Arama sırasında ağ hatası:", error);
        searchResultsList.innerHTML = `<p class="px-4 py-2 text-sm text-red-400">Ağ hatası.</p>`;
        snackbar.error(`Arama yapılamadı: ${error.message || 'Bilinmeyen Hata'}`);
    }
}


export function setupNavbarInteractions(): void {
    initLanguageSelector()
    const searchInput = document.getElementById('search-input') as HTMLInputElement;
    const searchResultsDropdown = document.getElementById('search-results-dropdown');

    if (!searchInput || !searchResultsDropdown) {
        console.warn("Navbar etkileşim elemanları bulunamadı. Arama fonksiyonu başlatılamıyor.");
        return;
    }

    let searchTimeout: number | null = null;
    searchInput.addEventListener("input", (e) => {
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        const query = (e.target as HTMLInputElement).value.trim();
        searchTimeout = setTimeout(() => {
            searchPlayers(query);
        }, 300);
    });

    searchInput.addEventListener("blur", () => {
        setTimeout(() => {
            searchResultsDropdown.classList.remove('opacity-100', 'scale-100');
            searchResultsDropdown.classList.add('opacity-0', 'scale-95');
            setTimeout(() => {
                searchResultsDropdown.classList.add('hidden');
            }, 200);
        }, 150);
    });

    searchInput.addEventListener('focus', () => {
        const query = searchInput.value.trim();
        if (query.length >= 2) {
            searchResultsDropdown.classList.remove('hidden');
            requestAnimationFrame(() => {
                searchResultsDropdown.classList.remove('opacity-0', 'scale-95');
                searchResultsDropdown.classList.add('opacity-100', 'scale-100');
            });
        }
    });

    document.addEventListener('click', (event) => {
        if (
            searchResultsDropdown.classList.contains('opacity-100') &&
            !searchInput.contains(event.target as Node) &&
            !searchResultsDropdown.contains(event.target as Node)
        ) {
            searchResultsDropdown.classList.remove('opacity-100', 'scale-100');
            searchResultsDropdown.classList.add('opacity-0', 'scale-95');
            setTimeout(() => {
                searchResultsDropdown.classList.add('hidden');
            }, 200);
        }
    });
}