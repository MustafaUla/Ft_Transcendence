import { snackbar } from "../../utils/snackbar"
import { authFetch } from "../../utils/authFetch";
import { bufferToBase64 } from "../../utils/convertImg";

export function friend(): void {
  const requestsContainer = document.getElementById("friend-requests");
  const friendsContainer = document.getElementById("friends-list");
  const blocksContainer = document.getElementById("block-list");
  const detailContent = document.getElementById("detail-content");
  const detailHeader = document.getElementById("detail-header");

  if (!requestsContainer || !friendsContainer || !blocksContainer || !detailContent || !detailHeader) {
    console.error("Gerekli DOM elemanları bulunamadı. Lütfen HTML yapınızı kontrol edin.");
    snackbar.error("Arkadaşlık yönetimi sayfası yüklenemedi. Eksik elementler.");
    return;
  }

  const handleAction = async (action: string, userId: number) => {
    if (action === "message") {
      snackbar.info(`Mesajlaşma başlatılıyor: ${userId}`);
      window.location.hash = `#/messages?user=${userId}`;
      return;
    }
    if (action === "profile") {
      snackbar.info(`Profil görüntüleniyor: ${userId}`);
      window.location.hash = `#/profile/${userId}`;
      return;
    }

    try {
      const response = await authFetch(`/api/friends/${action}/${userId}`, {
        method: "POST",
      });
      const data = await response.json();
      
      if (response.ok) {
        snackbar.success(data.message || `İşlem '${action}' başarıyla tamamlandı!`);
        await loadFriendRequests();
        await loadFriends();
        await loadBlocks();
      } else {
        snackbar.error(data.message || `İşlem '${action}' sırasında hata oluştu.`);
      }
    } catch (err: any) {
      snackbar.error(`İşlem sırasında ağ hatası oluştu: ${err.message || 'Bilinmeyen Hata'}`);
    }
  };

  const attachDetailButtonEvents = () => {
    const buttons = detailContent.querySelectorAll("button[data-action]");
    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-action");
        const id = Number(btn.getAttribute("data-id"));
        if (action && !isNaN(id)) {
          handleAction(action, id);
        }
      });
    });
  };

  const showFriendRequestDetail = (user: { id: number; username: string; photo?: { type: string; data: number[] } }) => {
    detailHeader.innerText = "İstek: " + user.username;
    const userPhotoUrl = bufferToBase64(user.photo);
    detailContent.innerHTML = `
      <div class="bg-[#2a2a3b] p-6 rounded-lg shadow-md text-gray-100 flex items-center gap-4">
        <img src="${userPhotoUrl}" alt="${user.username}" class="w-16 h-16 rounded-full object-cover border-2 border-purple-500">
        <div>
          <p class="mb-2 text-lg font-semibold">👤 ${user.username}</p>
          <p class="text-sm text-gray-400">size arkadaşlık isteği gönderdi.</p>
        </div>
      </div>
      <div class="flex gap-3 mt-4 justify-center">
        <button class="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-white font-medium" data-action="accept" data-id="${user.id}">Kabul Et</button>
        <button class="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-white font-medium" data-action="reject" data-id="${user.id}">Reddet</button>
        <button class="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg text-white font-medium" data-action="block" data-id="${user.id}">Blokla</button>
      </div>
    `;
    attachDetailButtonEvents();
  };

  const showFriendDetail = (user: { id: number; username: string; photo?: { type: string; data: number[] } }) => {
    detailHeader.innerText = "Arkadaş: " + user.username;
    const userPhotoUrl = bufferToBase64(user.photo);
    detailContent.innerHTML = `
      <div class="bg-[#2a2a3b] p-6 rounded-lg shadow-md text-gray-100 flex items-center gap-4">
        <img src="${userPhotoUrl}" alt="${user.username}" class="w-16 h-16 rounded-full object-cover border-2 border-purple-500">
        <div>
          <p class="mb-2 text-lg font-semibold">👤 ${user.username}</p>
          <p class="text-sm text-gray-400">Artık bir arkadaşınız.</p>
        </div>
      </div>
      <div class="flex gap-3 flex-wrap mt-4 justify-center">
        <button class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-white font-medium" data-action="message" data-id="${user.id}">Mesaj Gönder</button>
        <button class="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-white font-medium" data-action="profile" data-id="${user.id}">Profili Gör</button>
        <button class="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-white font-medium" data-action="unfriend" data-id="${user.id}">Arkadaşlıktan Çıkar</button>
        <button class="bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg text-white font-medium" data-action="block" data-id="${user.id}">Blokla</button>
      </div>
    `;
    attachDetailButtonEvents();
  };

  const showBlockDetail = (user: { id: number; username: string; photo?: { type: string; data: number[] } }) => {
    detailHeader.innerText = "Engellenen: " + user.username;
    const userPhotoUrl = bufferToBase64(user.photo);
    detailContent.innerHTML = `
      <div class="bg-[#2a2a3b] p-6 rounded-lg shadow-md text-gray-100 flex items-center gap-4">
        <img src="${userPhotoUrl}" alt="${user.username}" class="w-16 h-16 rounded-full object-cover border-2 border-red-500">
        <div>
          <p class="mb-2 text-lg font-semibold">🚫 ${user.username}</p>
          <p class="text-sm text-gray-400">Bu kullanıcıyı engellediniz.</p>
        </div>
      </div>
      <div class="flex gap-3 mt-4 justify-center">
        <button class="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-white font-medium" data-action="unblock" data-id="${user.id}">Engeli Kaldır</button>
      </div>
    `;
    attachDetailButtonEvents();
  };

  const loadFriendRequests = async () => {
    requestsContainer.innerHTML = '<p class="text-gray-400 text-center py-4">İstekler yükleniyor...</p>';
    try {
      const response = await authFetch("/api/friends/requests", { method: "GET" });
      const requests: { id: number; username: string; photo?: { type: string; data: number[] } }[] = await response.json();
      
      requestsContainer.innerHTML = "";

      if (requests && requests.length > 0) {
        const requestElements = requests.map((user) => {
          const userPhotoUrl = bufferToBase64(user.photo);
          const div = document.createElement("div");
          div.className = "bg-[#2a2a3b] p-3 rounded-lg cursor-pointer hover:bg-[#3a3a4b] flex items-center gap-3";
          div.dataset.userId = String(user.id);
          div.innerHTML = `
            <img src="${userPhotoUrl}" alt="${user.username}" class="w-10 h-10 rounded-full object-cover">
            <span>${user.username}</span>
          `;
          div.onclick = () => showFriendRequestDetail(user);
          return div;
        });
        requestElements.forEach(el => requestsContainer.appendChild(el));

        showFriendRequestDetail(requests[0]);
      } else {
        requestsContainer.innerHTML = '<p class="text-gray-400 text-center py-4">Bekleyen arkadaşlık isteği yok.</p>';
        detailContent.innerHTML = '<p class="text-gray-400 text-center py-4">Detay yok.</p>';
        detailHeader.innerText = "Detay";
      }
    } catch (err: any) {
      snackbar.error(`Arkadaşlık istekleri yüklenemedi: ${err.message || 'Bilinmeyen Hata'}`);
      requestsContainer.innerHTML = '<p class="text-red-400 text-center py-4">Yüklenirken hata oluştu.</p>';
    }
  };

  const loadFriends = async () => {
    friendsContainer.innerHTML = '<p class="text-gray-400 text-center py-4">Arkadaşlar yükleniyor...</p>';
    try {
      const response = await authFetch("/api/friends", { method: "GET" });
      const data: { friends: { id: number; username: string; photo?: { type: string; data: number[] } }[] } = await response.json();
      const friends = data.friends;
      friendsContainer.innerHTML = "";

      if (friends && friends.length > 0) {
        const friendElements = friends.map((user) => {
          const userPhotoUrl = bufferToBase64(user.photo);
          const div = document.createElement("div");
          div.className = "bg-[#2a2a3b] p-3 rounded-lg cursor-pointer hover:bg-[#3a3a4b] flex items-center gap-3";
          div.dataset.userId = String(user.id);
          div.innerHTML = `
            <img src="${userPhotoUrl}" alt="${user.username}" class="w-10 h-10 rounded-full object-cover">
            <span>${user.username}</span>
          `;
          div.onclick = () => showFriendDetail(user);
          return div;
        });
        friendElements.forEach(el => friendsContainer.appendChild(el));
        
        if (requestsContainer.children.length === 0 && friendElements.length > 0) {
            showFriendDetail(friends[0]);
        }
      } else {
        friendsContainer.innerHTML = '<p class="text-gray-400 text-center py-4">Henüz arkadaşınız yok.</p>';
      }
    } catch (err: any) {
      snackbar.error(`Arkadaşlar yüklenemedi: ${err.message || 'Bilinmeyen Hata'}`);
      friendsContainer.innerHTML = '<p class="text-red-400 text-center py-4">Yüklenirken hata oluştu.</p>';
    }
  };

  const loadBlocks = async () => {
    blocksContainer.innerHTML = '<p class="text-gray-400 text-center py-4">Engellenenler yükleniyor...</p>';
    try {
      const response = await authFetch("/api/friends/blocked", { method: "GET" });
      const data: { blockedUsers: { id: number; username: string; photo?: { type: string; data: number[] } }[] } = await response.json();
      blocksContainer.innerHTML = "";

      if (data && data.blockedUsers && data.blockedUsers.length! > 0) {
        const blockElements = data.blockedUsers.map((user) => {
          const userPhotoUrl = bufferToBase64(user.photo);
          const div = document.createElement("div");
          div.className = "bg-[#2a2a3b] p-3 rounded-lg cursor-pointer hover:bg-[#3a3a4b] flex items-center gap-3";
          div.dataset.userId = String(user.id);
          div.innerHTML = `
            <img src="${userPhotoUrl}" alt="${user.username}" class="w-10 h-10 rounded-full object-cover border-2 border-red-500">
            <span>${user.username}</span>
          `;
          div.onclick = () => showBlockDetail(user);
          return div;
        });
        blockElements.forEach(el => blocksContainer.appendChild(el));

        if (requestsContainer.children.length === 0 && friendsContainer.children.length === 0 && blockElements.length > 0) {
            showBlockDetail(data.blockedUsers[0]);
        }
      } else {
        blocksContainer.innerHTML = '<p class="text-gray-400 text-center py-4">Engellenen kullanıcı yok.</p>';
      }
    } catch (err: any) {
      snackbar.error(`Engellenen kullanıcılar yüklenemedi: ${err.message || 'Bilinmeyen Hata'}`);
      blocksContainer.innerHTML = '<p class="text-red-400 text-center py-4">Yüklenirken hata oluştu.</p>';
    }
  };

  loadFriendRequests();
  loadFriends();
  loadBlocks();
}