import { useStore, fetchAndSetCurrentUser } from "../../store/useStore";
import { authFetch } from "../../utils/authFetch";
import { bufferToBase64 } from "../../utils/convertImg";
import { getSocket } from "../../socket";

export async function loadRecentMatches() {
  const token = localStorage.getItem("token");
  if (!token) return;

  const loadingEl = document.getElementById("recent-matches-loading");
  const contentEl = document.getElementById("recent-matches-content");
  const emptyEl = document.getElementById("recent-matches-empty");
  const tbodyEl = document.getElementById("recent-matches-tbody");

  if (!loadingEl || !contentEl || !emptyEl || !tbodyEl) return;

  try {
    loadingEl.classList.remove("hidden");
    contentEl.classList.add("hidden");
    emptyEl.classList.add("hidden");
    if (tbodyEl) tbodyEl.innerHTML = '';
    
    let currentUser = useStore.getState()?.user;
    
    if (!currentUser) {
     currentUser =  await fetchAndSetCurrentUser();
    }

    const response = await authFetch("/api/user/recent-matches");

    if (response.ok) {
      const data = await response.json();
      const matches = data.matches || [];

      loadingEl.classList.add("hidden");

      if (matches.length === 0) {
        emptyEl.classList.remove("hidden");
      } else {
        contentEl.classList.remove("hidden");
        
        tbodyEl.innerHTML = matches.map((match: any) => {
          const currentUserId = parseInt(currentUser!.id);
          const winnerId = parseInt(match.winnerId);
          const player1Id = parseInt(match.player1Id);
          const player2Id = parseInt(match.player2Id);
          
          console.log('Match Debug:', {
            currentUserId,
            winnerId,
            player1Id,
            player2Id,
            player1Username: match.player1Username,
            player2Username: match.player2Username,
            player1Score: match.player1Score,
            player2Score: match.player2Score
          });
          
          const isWinner = currentUserId === winnerId;
          
          const opponent = player1Id === currentUserId 
            ? match.player2Username 
            : match.player1Username;
            
          let displayScore: string;
          if (player1Id === currentUserId) {
            displayScore = `${match.player1Score} - ${match.player2Score}`;
          } else {
            displayScore = `${match.player2Score} - ${match.player1Score}`;
          }
          
          const result = isWinner ? 'Win' : 'Loss';
          const resultClass = isWinner ? 'text-green-400' : 'text-red-400';
          const date = new Date(match.playedAt).toLocaleDateString('tr-TR');

          return `
            <tr class="hover:bg-[#2a2a3b]/40 transition">
              <td class="py-3 px-4">${opponent}</td>
              <td class="py-3 px-4 capitalize">${match.gameMode}</td>
              <td class="py-3 px-4">${displayScore}</td>
              <td class="py-3 px-4 ${resultClass} font-semibold">${result}</td>
              <td class="py-3 px-4">${date}</td>
            </tr>
          `;
        }).join('');
      }
    } else {
      throw new Error('Failed to fetch matches');
    }
  } catch (error) {
    console.error('Recent matches yüklenirken hata:', error);
    loadingEl.classList.add("hidden");
    emptyEl.classList.remove("hidden");
    if (emptyEl) {
      emptyEl.innerHTML = '<p class="text-red-400">Maçlar yüklenirken bir hata oluştu.</p>';
    }
  }
}

export async function loadFriendsStatus() {
  const friendsList = document.getElementById("friends-list");
  if (!friendsList) return;

  try {
    friendsList.innerHTML = '<li class="text-center text-purple-300"><div class="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-400 mx-auto"></div><p class="mt-2">Arkadaşlar yükleniyor...</p></li>';

    const friendsResponse = await authFetch("/api/friends", { method: "GET" });
    if (!friendsResponse.ok) {
      throw new Error('Arkadaşlar getirilemedi');
    }

    const friendsData = await friendsResponse.json();
    const friends = friendsData.friends || [];

    if (friends.length === 0) {
      friendsList.innerHTML = '<li class="text-center text-purple-300 py-4">Henüz arkadaşınız yok.</li>';
      return;
    }

    const friendsWithStatus = await Promise.all(
      friends.map(async (friend: any) => {
        try {
          const statusResponse = await authFetch(`/api/is-online/${friend.id}`);
          const statusData = statusResponse.ok ? await statusResponse.json() : { isOnline: false };
          
          return {
            ...friend,
            isOnline: statusData.isOnline || false,
            status: statusData.isOnline ? 'online' : 'offline'
          };
        } catch (error) {
          console.warn(`${friend.username} için status alınamadı:`, error);
          return {
            ...friend,
            isOnline: false,
            status: 'offline'
          };
        }
      })
    );

    friendsWithStatus.sort((a, b) => {
      if (a.isOnline && !b.isOnline) return -1;
      if (!a.isOnline && b.isOnline) return 1;
      return a.username.localeCompare(b.username);
    });

    friendsList.innerHTML = friendsWithStatus.map((friend: any) => {
      const userPhotoUrl = bufferToBase64(friend.photo);
      
      let statusColor = friend.isOnline ? 'bg-green-500' : 'bg-gray-500';
      let statusText = friend.isOnline ? 'Çevrimiçi' : 'Çevrimdışı';

      return `
        <li class="flex items-center justify-between p-3 bg-[#2a2a3b] rounded-lg hover:bg-[#3a3a4b] transition-colors">
          <div class="flex items-center gap-3">
            <div class="relative">
              <img src="${userPhotoUrl}" alt="${friend.username}" class="w-10 h-10 rounded-full object-cover border-2 border-purple-500/30">
              <div class="absolute -bottom-1 -right-1 w-4 h-4 ${statusColor} rounded-full border-2 border-[#1e1e2e]"></div>
            </div>
            <div>
              <p class="font-semibold text-purple-200">${friend.username}</p>
              <p class="text-xs text-gray-400">${statusText}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button onclick="window.location.hash='#/messages?user=${friend.id}'" 
                    class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs text-white transition-colors"
                    title="Mesaj Gönder">
              💬
            </button>
            <button onclick="window.location.hash='#/profile/${friend.id}'" 
                    class="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-xs text-white transition-colors"
                    title="Profili Görüntüle">
              👤
            </button>
          </div>
        </li>
      `;
    }).join('');

  } catch (error) {
    console.error('Arkadaş durumları yüklenirken hata:', error);
    friendsList.innerHTML = '<li class="text-center text-red-400 py-4">Arkadaş durumları yüklenirken hata oluştu.</li>';
  }
  
  setupFriendStatusListeners();
}

let listenersSetup = false;
function setupFriendStatusListeners() {
  const socket = getSocket();
  if (!socket || listenersSetup) return;

  socket.on('user-online', (userId: string) => {
    updateFriendStatus(userId, true);
  });

  socket.on('user-offline', (userId: string) => {
    updateFriendStatus(userId, false);
  });

  listenersSetup = true;
}

function updateFriendStatus(userId: string, isOnline: boolean) {
  const friendsList = document.getElementById("friends-list");
  if (!friendsList) return;

  const friendItems = friendsList.querySelectorAll('li');
  
  friendItems.forEach(item => {
    const messageBtn = item.querySelector(`button[onclick*="user=${userId}"]`);
    const profileBtn = item.querySelector(`button[onclick*="profile/${userId}"]`);
    
    if (messageBtn || profileBtn) {
      const statusIndicator = item.querySelector('.absolute.w-4.h-4');
      const statusText = item.querySelector('.text-xs.text-gray-400');
      
      if (statusIndicator) {
        statusIndicator.className = `absolute -bottom-1 -right-1 w-4 h-4 ${isOnline ? 'bg-green-500' : 'bg-gray-500'} rounded-full border-2 border-[#1e1e2e]`;
      }
      
      if (statusText) {
        statusText.textContent = isOnline ? 'Çevrimiçi' : 'Çevrimdışı';
      }
    }
  });
}

(window as any).playGameWithFriend = async function(friendId: number) {
  try {
    localStorage.removeItem('waitingForFriend');
    localStorage.removeItem('waitingForFriendName');
    localStorage.removeItem('friendGameOpponent');
    localStorage.removeItem('friendGameMode');
    
    const friendResponse = await authFetch(`/api/user/${friendId}`);
    if (!friendResponse.ok) {
      alert("Arkadaş bilgileri alınamadı!");
      return;
    }
    
    const friendData = await friendResponse.json();
    const friendUsername = friendData.user.username;
    
    localStorage.setItem('waitingForFriend', friendId.toString());
    localStorage.setItem('waitingForFriendName', friendUsername);
    localStorage.setItem('friendGameMode', 'true');
    
    let currentUsername = useStore.getState()?.user?.username;
    if (!currentUsername) {
      try {
        const profileResponse = await authFetch('/api/profile');
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          currentUsername = profileData.user.username;
        }
      } catch (error) {
        console.warn('Kullanıcı adı alınamadı:', error);
        currentUsername = 'Bilinmeyen';
      }
    }
    
    const socket = getSocket();
    if (socket) {
      socket.emit('game_waiting', { 
        toUserId: friendId.toString(),
        fromUsername: currentUsername || 'Bilinmeyen'
      });
    }
    
    window.location.hash = '#/friend-game';
    
  } catch (error) {
    console.error("Maç başlatılırken hata:", error);
    alert("Maç başlatılırken hata oluştu.");
  }
};

(window as any).inviteFriendToGame = (window as any).playGameWithFriend;
