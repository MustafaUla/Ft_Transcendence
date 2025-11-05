import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;
const token = localStorage.getItem('token');
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function initSocket() {
  if (socket) return socket;

  socket = io(API_BASE_URL, {
    auth: { token },
    path: "/socket.io/",
    transports: ["websocket"],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on("game_notification", ({ fromUserId, fromUsername, message }) => {
    console.log("🎮 Oyun bildirimi:", message);
    showGameNotification(fromUserId, fromUsername);
  });

  socket.on("friend_joined_game", ({ friendId }) => {
    console.log("🚀 Arkadaş maça katıldı:", friendId);
    startFriendGame(friendId);
  });

  socket.on("reconnect_failed", () => {
      initSocket();
  });
  return socket;
}

export function getSocket() {
  return socket;
}

export function sendPrivateMessage(toUserId: string, content: string) {
  if (!socket) return;
  socket.emit("private_message", { toUserId, content });
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

function showGameNotification(fromUserId: string, message: string) {
  const notificationModal = document.createElement('div');
  notificationModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  notificationModal.innerHTML = `
    <div class="bg-[#1e1e2e] border border-purple-500/30 rounded-lg p-6 max-w-md mx-4">
      <div class="text-center">
        <div class="text-4xl mb-4">🎮</div>
        <h3 class="text-xl font-bold text-purple-300 mb-2">Oyun Daveti</h3>
        <p class="text-gray-300 mb-6">${message}</p>
        <div class="flex gap-3 justify-center">
          <button id="join-game-btn" class="bg-green-600 hover:bg-green-700 px-6 py-2 rounded text-white font-semibold transition-colors">
            Katıl
          </button>
          <button id="decline-game-btn" class="bg-red-600 hover:bg-red-700 px-6 py-2 rounded text-white font-semibold transition-colors">
            Reddet
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(notificationModal);

  const joinBtn = notificationModal.querySelector('#join-game-btn');
  joinBtn?.addEventListener('click', () => {
    if (socket) {
      socket.emit('join_friend_game', { toUserId: fromUserId });
    }
    document.body.removeChild(notificationModal);
  });

  const declineBtn = notificationModal.querySelector('#decline-game-btn');
  declineBtn?.addEventListener('click', () => {
    document.body.removeChild(notificationModal);
  });

  setTimeout(() => {
    if (document.body.contains(notificationModal)) {
      document.body.removeChild(notificationModal);
    }
  }, 10000);
}

function startFriendGame(friendId: string) {
  localStorage.setItem('friendGameOpponent', friendId);
  localStorage.setItem('friendGameMode', 'true');
  
  window.location.hash = '#/multiplayer';
}
window.addEventListener('beforeunload', () => {
  disconnectSocket();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    disconnectSocket();
  } else if (document.visibilityState === 'visible') {
    const token = localStorage.getItem('token');
    if (token && !socket) {
      initSocket();
    }
  }
});

document.getElementById("reconnectBtn")?.addEventListener("click", () => {
  initSocket();
});
