import { snackbar } from "../..//utils/snackbar";
import { getSocket, sendPrivateMessage } from "../../socket.js";
import { authFetch } from "../../utils/authFetch.js";
import { bufferToBase64 } from "../../utils/convertImg.js";
import { fetchAndSetCurrentUser } from "../../store/useStore";

declare global {
  interface Window {
    playGameWithFriend: (friendId: number) => Promise<void>;
  }
}

export async function Messages(): Promise<void> {

  let socket = getSocket();
  if (!socket) {
    snackbar.error("Soket bağlantı hatası. Lütfen sayfayı yenileyin.");
    return;
  }

const chatList = document.getElementById("chat-list")!;
const chatUsernameElem = document.getElementById("chat-username")!;
const messagesElem = document.getElementById("chat-messages")!;
const messageForm = document.getElementById("message-form") as HTMLFormElement;
const inviteBox = document.getElementById("game-invite-box")!;
const inviteButton = document.getElementById("game-invite-button")!;
const messageInput = messageForm.querySelector("input") as HTMLInputElement;
const status = document.getElementById("online-status")!;


  if (
    !chatList ||
    !chatUsernameElem ||
    !messagesElem ||
    !messageForm ||
    !messageInput ||
    !status ||
    !inviteBox ||
    !inviteButton
  ) {
    console.error("Required DOM elements not found.");
    return;
  }

  let currentChatUserId: string = "";
  const user = await fetchAndSetCurrentUser();
  const myUserId = user?.id ?? "";
  const allChats: Record<string, Array<{ from: string; content: string }>> = {};

  interface ConversationUser {
    id: number;
    username: string;
    photo?: { type: string; data: number[] };
  }

  async function fetchUser(id: string) {
    try {
      const response = await authFetch(`/api/user/${id}`);
      if (!response.ok) {
        throw new Error("User information could not be retrieved.");
      }
      const data = await response.json();
      return data;
    } catch (err: any) {
      console.error(err);
      snackbar.error(err.message);
      return null;
    }
  }

  async function fetchSendMessage(toUserId: string, content: string) {
    try {
      const payload = { content };
      const response = await authFetch(`/api/chat/messages/${toUserId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Mesaj gönderilemedi.");
      }
    } catch (err: any) {
      console.error("Mesaj gönderme hatası:", err);
      snackbar.error(`Mesaj gönderme hatası: ${err.message}`);
    }
  }

  async function getSendMessage(toUserId: string) {
    try {
      const response = await authFetch(`/api/chat/messages/${toUserId}`);
      if (!response.ok) {
        throw new Error("chat not found.");
      }
      const data = await response.json();
      const messages = data.messages;

      allChats[toUserId] = messages.map((msg: any) => ({
        from: msg.fromUserId.toString(),
        content: msg.content,
      }));

      renderMessages(toUserId);
    } catch (err: any) {
      console.error(err);
    }
  }

  async function fetchOnlineStatus() {
    try {
      if (!currentChatUserId) return;
      const res = await authFetch(`/api/is-online/${currentChatUserId}`);
      if (!res.ok) {
        status.classList.remove("hidden");
        status.className = "w-2 h-2 rounded-full bg-red-500";
        return;
      }
      const data = await res.json();
      updateStatusDisplay(data.isOnline);
    } catch (err: any) {
      console.error("Online durumu çekme hatası:", err);
      updateStatusDisplay(false);
    }
  }

  async function loadConversations() {
    try {
      const response = await authFetch("/api/chat/conversations", { method: "GET" });
      if (!response.ok) {
        throw new Error("Sohbet listesi yüklenemedi.");
      }
      const data = await response.json();
      const conversations: ConversationUser[] = data.users || [];
      chatList!.innerHTML = "";

      const params = new URLSearchParams(window.location.hash.split("?")[1]);
      const urlUserIdParam = params.get("user");
      const urlUserId = urlUserIdParam ? Number(urlUserIdParam) : null;

      if (urlUserId && !isNaN(urlUserId)) {
        const userInConversations = conversations.find((u) => u.id === urlUserId);
        if (userInConversations) {
          await selectChat(userInConversations.id.toString(), userInConversations.username);
        } else {
          await startNewChat(urlUserId);
        }
      } else if (conversations.length > 0) {
        await selectChat(conversations[0].id.toString(), conversations[0].username);
      } else {
        showEmptyChatScreen();
      }

      for (const user of conversations) {
        await ensureChatUser(user.id.toString());
      }
    } catch (error: any) {
      console.error("Sohbet listesi yüklenirken hata:", error);
      if (chatList)
        chatList.innerHTML = '<p class="text-red-400 text-center py-4">Error loading chat list.</p>';
    }
  }

  async function startNewChat(userId: number) {
    try {
      const userProfileResponse = await authFetch(`/api/user/${userId}`, { method: "GET" });
      if (!userProfileResponse.ok) {
        throw new Error("Kullanıcı profili yüklenemedi.");
      }
      const userData = await userProfileResponse.json();
      const newUserForChat: ConversationUser = {
        id: userData.user.id,
        username: userData.user.username,
        photo: userData.user.photo,
      };
      await ensureChatUser(newUserForChat.id.toString());
      await selectChat(newUserForChat.id.toString(), newUserForChat.username);
      snackbar.success(`${newUserForChat.username} ile sohbet başlatıldı.`);
    } catch (profileError: any) {
      console.error(`URL kullanıcısı ${userId} çekilemedi:`, profileError);
      showEmptyChatScreen();
    }
  }

  function showEmptyChatScreen() {
    if (!chatList || !messagesElem || !chatUsernameElem)
        return;
    chatList.innerHTML = `<p class="text-gray-400 text-center py-4">You don't have any chats yet.</p>`;
    messagesElem.innerHTML = '<p class="text-gray-400 text-center py-4">Select or search for a user to start a chat.</p>';
    chatUsernameElem.textContent = "Chat";
    inviteBox.classList.add('hidden');
  }

  socket.on("private_message", (msg: { fromUserId: string; content: string }) => {
    addMessage(msg.fromUserId.toString(), msg.content, true);
    if (messagesElem.innerHTML.includes("You don't have any chats yet.")) {
      messagesElem.innerHTML = '';
    }
    if (msg.fromUserId.toString() === currentChatUserId.toString()) {
      renderMessages(currentChatUserId);
    }
  });

  let inviteResetTimeout: ReturnType<typeof setTimeout> | null = null;
  function resetInviteButton() {
    if (inviteButton) {
      inviteButton.innerHTML = "Oyun Daveti Gönder";
      inviteButton.classList.remove('bg-green-500', 'bg-red-500');
      inviteButton.classList.add('bg-purple-700', 'hover:bg-purple-600');
      inviteButton.classList.remove('hidden');
      inviteButton.onclick = async () => {
        if (!currentChatUserId || !window.playGameWithFriend) {
          snackbar.error("Oyun daveti gönderilemiyor.");
          return;
        }
        
        try {
          await window.playGameWithFriend(parseInt(currentChatUserId));
        } catch (error) {
          console.error('Oyun daveti gönderilirken hata:', error);
          snackbar.error('Oyun daveti gönderilirken bir hata oluştu.');
        }
      };
    }
    if (inviteResetTimeout) clearTimeout(inviteResetTimeout);
  }

  function updateInviteButtonStatus(isOnline: boolean) {
    if (isOnline) {
      inviteButton.classList.remove('hidden');
      resetInviteButton();
    } else {
      inviteButton.classList.add('hidden');
    }
  }

  socket.on("game_waiting", ({ fromUserId, fromUsername }: { fromUserId: string, fromUsername: string }) => {
    if (fromUserId !== currentChatUserId) {
      snackbar.info(`${fromUsername} seni oyuna davet etti! Sohbet ekranına git.`);
      return;
    }

    if (inviteButton) {
      inviteButton.innerHTML = `
        <span class="text-sm mr-2">🎮 ${fromUsername} seni oyuna davet etti</span>
        <div class="flex gap-2">
          <button id="accept-btn" class="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600 transition">Kabul Et</button>
          <button id="decline-btn" class="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition">Reddet</button>
        </div>
      `;
      inviteButton.classList.remove('hidden');

      const acceptBtn = document.getElementById("accept-btn");
      const declineBtn = document.getElementById("decline-btn");

      acceptBtn?.addEventListener("click", () => {
        socket.emit("accept_game_invite", { toUserId: fromUserId });
        snackbar.success("Davet kabul edildi, oyun başlıyor!");
        window.location.hash = '#/friend-game';
        resetInviteButton();
      });

      declineBtn?.addEventListener("click", () => {
        socket.emit("decline_game_invite", { toUserId: fromUserId });
        snackbar.info("Davet reddedildi.");
        resetInviteButton();
      });

      inviteResetTimeout = setTimeout(() => {
        snackbar.info("Davet zaman aşımına uğradı.");
        resetInviteButton();
      }, 15000);
    }
  });

  socket.on("invite_accepted", ({ byUserId }: { byUserId: string }) => {
    if (byUserId === currentChatUserId.toString()) {
      snackbar.success("Arkadaşın davetini kabul etti!");
    }
  });

  function addMessage(user: string, content: string, incoming: boolean): void {

    if (!allChats[user]) allChats[user] = [];
    allChats[user].push({ from: incoming ? user : myUserId, content });

    ensureChatUser(user);
    if (user === currentChatUserId.toString()) {
      renderMessages(user);
    } else if (incoming) {
      snackbar.info(`Yeni mesaj: ${user}`);
    }
  }

  async function ensureChatUser(id: string): Promise<void> {
    const data = await fetchUser(id);
    if (!data) return;

    const { user, photo } = data;
    const image = bufferToBase64(photo);

    if (!document.querySelector(`button[data-user="${id}"]`)) {
      const button = document.createElement("button");
      button.className =
        "bg-[#2a2a3b] rounded-lg px-4 py-3 text-left hover:bg-purple-600/20 transition flex items-center gap-3";
      button.dataset.user = id;

      button.innerHTML = `
        <img src="${image}" alt="${user.username}" class="w-8 h-8 rounded-full object-cover" />
        <div class="font-semibold text-purple-300">${user.username}</div>
      `;

      button.onclick = () => selectChat(id, user.username);
      chatList.prepend(button);
    }
  }

  async function selectChat(id: string, username: string): Promise<void> {
    currentChatUserId = id;
    chatUsernameElem.textContent = username;
    inviteBox.classList.remove('hidden');
    await getSendMessage(id);
    await fetchOnlineStatus();
  }

  function renderMessages(user: string): void {
    messagesElem.innerHTML = "";
    const chat = allChats[user] || [];

    chat.forEach((msg) => {
      const div = document.createElement("div");
      div.className =
        msg.from.toString() === myUserId.toString()
          ? "self-end bg-purple-500/30 px-4 py-2 rounded-xl max-w-[60%] text-sm"
          : "self-start bg-purple-700/20 px-4 py-2 rounded-xl max-w-[60%] text-sm";
      div.textContent = msg.content;
      messagesElem.appendChild(div);
    });
    messagesElem.scrollTop = messagesElem.scrollHeight;
  }

  function updateStatusDisplay(isOnline: boolean) {
    status.classList.remove('hidden');
    status.className = `w-2 h-2 rounded-full ${isOnline ? "bg-green-400" : "bg-red-500"}`;
    updateInviteButtonStatus(isOnline);
  }

  messageForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const content = messageInput.value.trim();
    if (!content || !currentChatUserId) return;

    sendPrivateMessage(currentChatUserId, content);
    addMessage(currentChatUserId, content, false);
    fetchSendMessage(currentChatUserId, content);
    messageInput.value = "";
  });

  const params = new URLSearchParams(window.location.hash.split("?")[1]);
  const urlUser = params.get("user");
  await loadConversations();
  if (urlUser && !currentChatUserId) {
      await startNewChat(parseInt(urlUser));
  }
}