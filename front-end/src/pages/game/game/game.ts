import { useStore } from "../../../store/useStore"
import { getCustomization } from "../../../store/gameCustomization";
import { Game3DRenderer } from "../game3D.js";
import { showCustomizer } from "../gameCustomizer.js";
import { t } from "../../i18n/index.js";
import { io } from 'socket.io-client';


declare global {
  interface Window {
    gameSocket: any;
  }
}


interface Player {
  x: number;
  y: number;
  score: number;
  userId?: string;
  username?: string;
}

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface GameState {
  player1: Player;
  player2: Player;
  ball: Ball;
  gameStarted: boolean;
  gameOver: boolean;
  winner: string;
  winnerId?: string;
}

interface Keys {
  [key: string]: boolean;
}

interface UserData {
  userId?: string;
  username?: string;
}

let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;
let gameMode: string | null = null;
let playerNumber: number = 0;
let socket: any = null;
let currentOpponent: string | null = null;
let isWaitingForSecondPlayer: boolean = false;

let game3DRenderer: Game3DRenderer | null = null;

const paddleWidth = 10;
const paddleHeight = 100;
const ballSize = 10;
const winScore = 3;

function clampPaddleY(y: number): number {
  return Math.max(0, Math.min(canvas.height - paddleHeight, y));
}

let gameState: GameState = {
  player1: { x: 10, y: 160, score: 0 },
  player2: { x: 770, y: 160, score: 0 },
  ball: { x: 400, y: 200, dx: 4, dy: 4 },
  gameStarted: false,
  gameOver: false,
  winner: ""
};

const keys: Keys = {};

const BOT_DECISION_INTERVAL = 1000;
let lastBotDecisionTime = Date.now();
let botTargetY: number | null = null;
const RANDOM_VARIANCE = 0.01;

let userData: UserData = {
  userId: undefined,
  username: undefined
};

export function initGame(mode?: string): void {
  canvas = document.getElementById("pong") as HTMLCanvasElement;
  ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  
  if (!canvas || !ctx) {
    console.error("Canvas element bulunamadı!");
    return;
  }
  setupEventListeners();
  setupCustomizationListeners();
  
  getUserDataFromStore();
  
  try {
    game3DRenderer = new Game3DRenderer(canvas);
    console.log('✅ 3D Renderer başarıyla başlatıldı!');
  } catch (error) {
    console.warn('⚠️ 3D renderer başlatılamadı, 2D fallback kullanılıyor:', error);
    game3DRenderer = null;
    
    const status = document.getElementById('status');
    if (status && error instanceof Error && error.message.includes('WebGL')) {
      status.style.color = '#fbbf24';
      status.textContent = '⚠️ WebGL desteklenmiyor, 2D modda oynanıyor';
      setTimeout(() => {
        if (status) {
          status.style.color = '';
          status.textContent = '';
        }
      }, 3000);
    }
  }
  
  if (mode) {
    switch (mode) {
      case 'bot':
        startBotMode();
        break;
      case 'local':
        startLocalMultiplayerMode();
        break;
      case 'multiplayer':
        startMultiplayerMode();
        break;
      case 'friend-game':
        startFriendGameMode();
        break;
      default:
        showGameModeSelection();
    }
  } else {
    showGameModeSelection();
  }
  
  gameLoop();
}

function setupEventListeners(): void {
  const botModeBtn = document.getElementById('botModeBtn') as HTMLButtonElement;
  const localMultiplayerBtn = document.getElementById('localMultiplayerBtn') as HTMLButtonElement;
  const multiplayerBtn = document.getElementById('multiplayerBtn') as HTMLButtonElement;

  botModeBtn?.addEventListener('click', () => startBotMode());
  localMultiplayerBtn?.addEventListener('click', () => startLocalMultiplayerMode());
  multiplayerBtn?.addEventListener('click', () => startMultiplayerMode());

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    keys[e.key] = true;
    
    if (e.key === 'r' && (gameState.gameOver || !gameState.gameStarted) && gameMode !== "multiplayer") {
      restartGame();
    }
  });

  window.addEventListener('keyup', (e: KeyboardEvent) => {
    keys[e.key] = false;
  });
  
}

function getUserDataFromStore(): void {
  try {
    const user = useStore.getState();
    console.log("Game - Kullanıcı bilgisi:", user);
    if (user && user.user?.username) {
      userData.userId = user.user?.id;
      userData.username = user.user?.username;
      console.log("Game - Ayarlanan userData:", userData);
    } else {
      userData.userId = undefined;
      userData.username = "Oyuncu";
      console.warn("Game - Kullanıcı bilgisi eksik, fallback kullanılıyor");
    }
  } catch (error) {
    console.warn("Kullanıcı bilgileri alınamadı:", error);
    userData.userId = undefined;
    userData.username = "Oyuncu";
  }
}

function startBotMode(): void {
  gameMode = 'bot';
  playerNumber = 1;
  resetGameState();
  hideGameModeSelection();
  initializeBotGame();
}

function startLocalMultiplayerMode(): void {
  gameMode = 'local';
  resetGameState();
  hideGameModeSelection();
  initializeLocalMultiplayerGame();
}

function startMultiplayerMode(): void {
  gameMode = 'multiplayer';
  resetGameState();
  hideGameModeSelection();
  connectToServer();
}

function startFriendGameMode(): void {
  gameMode = 'friend-game';
  resetGameState();
  hideGameModeSelection();
  
  connectToFriendGame();
}

function hideGameModeSelection(): void {
  const gameModeDiv = document.getElementById('gameMode') as HTMLElement;
  const mainTitle = document.getElementById('mainTitle') as HTMLElement;
  const scoreHeader = document.getElementById('scoreHeader') as HTMLElement;
  const status = document.getElementById('status') as HTMLElement;
  const pong = document.getElementById('pong') as HTMLElement;

  if (gameModeDiv) gameModeDiv.style.display = 'none';
  if (mainTitle) mainTitle.style.display = 'none';
  if (scoreHeader) scoreHeader.style.display = 'flex';
  if (status) status.style.display = 'block';
  if (pong) pong.style.display = 'block';
  
  hideSidebarAndNavbar();
}

function hideSidebarAndNavbar(): void {
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  
  if (sidebar) {
    sidebar.style.display = 'none';
  }
  if (sidebarToggle) {
    (sidebarToggle as HTMLElement).style.display = 'none';
  }
  
  const navbar = document.getElementById('navbar');
  const nav = document.querySelector('nav');
  
  if (navbar) {
    navbar.style.display = 'none';
  }
  if (nav) {
    nav.style.display = 'none';
  }
  
  const mainContainer = document.querySelector('.main-container');
  const appContainer = document.getElementById('app');
  
  if (mainContainer) {
    (mainContainer as HTMLElement).style.marginLeft = '0';
    (mainContainer as HTMLElement).style.width = '100%';
  }
  if (appContainer) {
    appContainer.style.paddingLeft = '0';
  }
}

function showSidebarAndNavbar(): void {
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  
  if (sidebar) {
    sidebar.style.display = '';
  }
  if (sidebarToggle) {
    (sidebarToggle as HTMLElement).style.display = '';
  }
  
  const navbar = document.getElementById('navbar');
  const nav = document.querySelector('nav');
  
  if (navbar) {
    navbar.style.display = '';
  }
  if (nav) {
    nav.style.display = '';
  }
  
  const mainContainer = document.querySelector('.main-container');
  const appContainer = document.getElementById('app');
  
  if (mainContainer) {
    (mainContainer as HTMLElement).style.marginLeft = '';
    (mainContainer as HTMLElement).style.width = '';
  }
  if (appContainer) {
    appContainer.style.paddingLeft = '';
  }
}

function showGameModeSelection(): void {
  const gameModeDiv = document.getElementById('gameMode') as HTMLElement;
  const mainTitle = document.getElementById('mainTitle') as HTMLElement;
  const scoreHeader = document.getElementById('scoreHeader') as HTMLElement;
  const status = document.getElementById('status') as HTMLElement;
  const pong = document.getElementById('pong') as HTMLElement;

  resetGameState();
  
  if (gameModeDiv) gameModeDiv.style.display = 'block';
  if (mainTitle) mainTitle.style.display = 'block';
  if (scoreHeader) scoreHeader.style.display = 'none';
  if (status) status.style.display = 'none';
  if (pong) pong.style.display = 'none';
}

function returnToDashboard(): void {
  if (gameMode === 'multiplayer' && socket && !gameState.gameOver && gameState.gameStarted) {
    console.log('Dashboard\'a dönüş - ESC event\'i gönderiliyor');
    socket.emit('escapePressed');
  }
  
  showSidebarAndNavbar();
  
  gameMode = null;
  playerNumber = 0;
  currentOpponent = null;
  isWaitingForSecondPlayer = false;
  resetGameState();
  
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  setTimeout(() => {
    
    window.location.hash = '#/dashboard';
  }, 500);
}

function initializeBotGame(): void {
  const status = document.getElementById('status') as HTMLElement;
  if (status) status.textContent = t('game.botMode');
  
  resetGameState();
  gameState.gameStarted = true;
  gameState.gameOver = false;
  gameState.player1.username = userData.username || t('game.you');
  gameState.player2.username = t('game.bot');
}

function initializeLocalMultiplayerGame(): void {
  const status = document.getElementById('status') as HTMLElement;
  if (status) status.textContent = t('game.localMode');
  
  resetGameState();
  gameState.gameStarted = true;
  gameState.gameOver = false;
  gameState.player1.username = t('game.player1');
  gameState.player2.username = t('game.player2');
}

function connectToServer(): void {
  const status = document.getElementById('status') as HTMLElement;
  if (status) status.textContent = t('game.connecting');
  
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://localhost:8443';
  
  try {
    socket = io(apiBaseUrl, {
      path: '/game/socket.io/'
    });
    window.gameSocket = socket;
    console.log('Game server bağlantısı (nginx üzerinden):', apiBaseUrl + '/game/socket.io/');
  } catch (error) {
    console.error('Socket.IO bağlantısı kurulamadı:', error);
    if (status) status.textContent = 'Game server bağlantısı kurulamadı!';
    return;
  }

  socket.emit('sendUserData', userData);

  socket.on('playerAssigned', (data: { playerNumber: number, roomId: string, opponent: string }) => {
    playerNumber = data.playerNumber;
    currentOpponent = data.opponent;
    
    if (status) status.textContent = `${t('game.player')} ${playerNumber} olarak atandın. Rakibin: ${currentOpponent}`;
  });

  socket.on('waitingForOpponent', () => {
    if (status) status.textContent = t('game.waitingOpponent');
    isWaitingForSecondPlayer = true;
  });

  socket.on('gameStarted', () => {
    if (status) status.textContent = `${t('game.gameStarted')} Rakibin: ${currentOpponent}`;
    isWaitingForSecondPlayer = false;
  });

  socket.on('gameUpdate', (newGameState: GameState) => {
    if (gameMode === 'multiplayer') {
      gameState = newGameState;
      
      if (!gameState.player1.username) {
        gameState.player1.username = playerNumber === 1 ? userData.username : (currentOpponent || 'Rakip');
      }
      if (!gameState.player2.username) {
        gameState.player2.username = playerNumber === 2 ? userData.username : (currentOpponent || 'Rakip');
      }
    }
  });

  socket.on('gameOver', (data: { winner: string, winnerId?: string, score: { player1: number, player2: number } }) => {
    gameState.gameOver = true;
    gameState.winner = data.winner;
    
    if (status) status.textContent = `Oyun bitti! ${data.winner} kazandı! Skor: ${data.score.player1} - ${data.score.player2}`;
    
    setTimeout(() => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      const btn = document.getElementById('backToDashboard');
      if (btn) {
        btn.click();
      } else {
        returnToDashboard();
      }
    }, 3000);
  });

  socket.on('gameEndedByEscape', (data: { winner: string, leftPlayerNumber: number, winnerId?: string, score?: { player1: number, player2: number } }) => {
    gameState.gameOver = true;
    gameState.gameStarted = false;
    gameState.winner = data.winner;
    
    if (status) status.textContent = data.winner;
    
    setTimeout(() => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      const btn = document.getElementById('backToDashboard');
      if (btn) {
        btn.click();
      } else {
        returnToDashboard();
      }
    }, 3000);
  });

  socket.on('roomClosed', () => {
    if (status) status.textContent = 'Oyun odası kapatıldı. Dashboard\'a dönülüyor...';
    
    setTimeout(() => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      const btn = document.getElementById('backToDashboard');
      if (btn) {
        btn.click();
      } else {
        returnToDashboard();
      }
    }, 1000);
  });

  socket.on('disconnect', () => {
    if (status) status.textContent = 'Bağlantı kesildi. Yeniden bağlanıyor...';
  });
}

async function connectToFriendGame(): Promise<void> {
  const status = document.getElementById('status') as HTMLElement;
  
  const waitingForFriend = localStorage.getItem('waitingForFriend');
  const waitingForFriendName = localStorage.getItem('waitingForFriendName');
  const friendGameOpponent = localStorage.getItem('friendGameOpponent');
  
  if (waitingForFriend) {
    if (status) status.textContent = `${waitingForFriendName} bekleniyor...`;
    currentOpponent = waitingForFriendName || 'Arkadaş';
    playerNumber = 1;
  } else if (friendGameOpponent) {
    if (status) status.textContent = `Maça katılınıyor...`;
    currentOpponent = 'Arkadaş';
    playerNumber = 2;
  }
  
  const { getSocket } = await import('../../../socket');
  socket = getSocket();
  
  if (!socket) {
    if (status) status.textContent = 'Chat bağlantısı bulunamadı!';
    return;
  }
  
  console.log('🎮 Friend game - Chat socket kullanılıyor');
  
  socket.on('friend_game_start', (data: { player1: string, player2: string }) => {
    if (status) status.textContent = `Maç başlıyor! vs ${currentOpponent}`;
    gameState.gameStarted = true;
    gameState.player1.username = data.player1;
    gameState.player2.username = data.player2;
    
    localStorage.removeItem('waitingForFriend');
    localStorage.removeItem('waitingForFriendName');
    localStorage.removeItem('friendGameOpponent');
    localStorage.removeItem('friendGameMode');
  });
  
  socket.on('friend_game_move', (data: { playerNumber: number, y: number }) => {
    if (data.playerNumber === 1) {
      gameState.player1.y = data.y;
    } else if (data.playerNumber === 2) {
      gameState.player2.y = data.y;
    }
  });
  
  socket.on('friend_game_update', (newGameState: GameState) => {
    gameState = newGameState;
  });
  
  socket.on('friend_game_over', (data: { winner: string, score: { player1: number, player2: number } }) => {
    gameState.gameOver = true;
    gameState.winner = data.winner;
    
    if (status) status.textContent = `Oyun bitti! ${data.winner} kazandı! Skor: ${data.score.player1} - ${data.score.player2}`;
    
    setTimeout(() => {
      returnToDashboard();
    }, 3000);
  });
  
  if (waitingForFriend) {
    socket.emit('start_friend_game', { 
      opponentId: waitingForFriend,
      myUsername: userData.username 
    });
  }
}

function resetGameState(): void {
  botTargetY = null;
  
  gameState = {
    player1: { x: 10, y: 160, score: 0 },
    player2: { x: 770, y: 160, score: 0 },
    ball: { x: 400, y: 200, dx: Math.random() > 0.5 ? 4 : -4, dy: Math.random() > 0.5 ? 2 : -2 },
    gameStarted: false,
    gameOver: false,
    winner: ""
  };
}

function restartGame(): void {
  if (gameMode === 'bot') {
    resetGameState();
    gameState.gameStarted = true;
    gameState.gameOver = false;
    gameState.player1.username = userData.username || "Sen";
    gameState.player2.username = "Bot";
  } else if (gameMode === 'local') {
    resetGameState();
    gameState.gameStarted = true;
    gameState.gameOver = false;
    gameState.player1.username = 'Player 1';
    gameState.player2.username = 'Player 2';
  }
}

function drawRect(x: number, y: number, width: number, height: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function drawCircle(x: number, y: number, radius: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawText(text: string, x: number, y: number, color: string = '#fff', font: string = '24px Arial'): void {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

function drawNet(): void {
  for (let i = 0; i < canvas.height; i += 20) {
    drawRect(canvas.width / 2 - 1, i, 2, 10, '#fff');
  }
}

function predictBallYAtPaddleX(): number {
    const { ball } = gameState;
    const paddleX = canvas.width - paddleWidth;
    const timeToReach = ball.dx !== 0
    ? (paddleX - ball.x) / ball.dx
    : Infinity;

    let y = ball.y + ball.dy * timeToReach;
    const minY = ballSize / 2;
    const maxY = canvas.height - ballSize / 2;
    while (y < minY || y > maxY) {
      if (y < minY) y = minY + (minY - y);
      if (y > maxY) y = maxY - (y - maxY);
    }
    return y;
   }

  function simulateBotKeyPress(targetY: number): void {
    const paddleCenter = gameState.player2.y + paddleHeight / 2;
    const key = paddleCenter < targetY ? 'ArrowDown' : 'ArrowUp';
    document.dispatchEvent(new KeyboardEvent('keydown', { key }));
    document.dispatchEvent(new KeyboardEvent('keyup',   { key }));
  }

function movePaddle(): void {
  if (gameMode === 'bot') {
    if (keys['w'] || keys['ArrowUp']) {
      gameState.player1.y = Math.max(0, gameState.player1.y - 5);
    }
    if (keys['s'] || keys['ArrowDown']) {
      gameState.player1.y = Math.min(canvas.height - paddleHeight, gameState.player1.y + 5);
    }
    const now = Date.now();
      
    if (now - lastBotDecisionTime >= BOT_DECISION_INTERVAL || botTargetY === null) {
    lastBotDecisionTime = now;

    const raw = predictBallYAtPaddleX() - paddleHeight / 2;
    const variance = (Math.random() - 0.5) * RANDOM_VARIANCE;
    const maxY = canvas.height - paddleHeight;
    botTargetY = Math.max(0, Math.min(raw + variance, maxY));

    simulateBotKeyPress(botTargetY);
  }
    if (botTargetY !== null) {
      if (gameState.player2.y < botTargetY) {
        gameState.player2.y = Math.min(botTargetY, gameState.player2.y + 5);
      } else if (gameState.player2.y > botTargetY) {
        gameState.player2.y = Math.max(botTargetY, gameState.player2.y - 5);
      }
    }
    {
      const minY = 0;
      const maxY = canvas.height - paddleHeight;
      if (gameState.player2.y < minY) gameState.player2.y = minY;
      if (gameState.player2.y > maxY) gameState.player2.y = maxY;
    }
  } else if (gameMode === 'local') {
    if (keys['w']) {
      gameState.player1.y = clampPaddleY(gameState.player1.y - 5);
    }
    if (keys['s']) {
      gameState.player1.y = clampPaddleY(gameState.player1.y + 5);
    }
    
    if (keys['ArrowUp']) {
      gameState.player2.y = clampPaddleY(gameState.player2.y - 5);
    }
    if (keys['ArrowDown']) {
      gameState.player2.y = clampPaddleY(gameState.player2.y + 5);
    }
  } else if (gameMode === 'multiplayer') {
    let paddleY = playerNumber === 1 ? gameState.player1.y : gameState.player2.y;
    
    if ((keys['w'] || keys['ArrowUp']) && !isWaitingForSecondPlayer) {
      paddleY = clampPaddleY(paddleY - 5);
    }
    if ((keys['s'] || keys['ArrowDown']) && !isWaitingForSecondPlayer) {
      paddleY = clampPaddleY(paddleY + 5);
    }
    if (socket && (keys['w'] || keys['s'] || keys['ArrowUp'] || keys['ArrowDown']) && !isWaitingForSecondPlayer) {
      socket.emit('playerMove', { playerNumber, y: paddleY });
    }
  }
}

function updateOfflineGameState(): void {
  if (!gameState.gameStarted || gameState.gameOver) return;

  const ball = gameState.ball;
  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.y <= 0) {
    ball.dy *= -1;
    ball.y = 0;
  } else if (ball.y >= canvas.height - ballSize) {
    ball.dy *= -1;
    ball.y = canvas.height - ballSize;
  }

  const player1 = gameState.player1;
  const player2 = gameState.player2;
  const player2PaddleHit = (
    ball.dx < 0 &&
    ball.x <= player1.x + paddleWidth + 2 &&
    ball.x >= player1.x - 2 &&
    ball.y + ballSize >= player1.y &&
    ball.y <= player1.y + paddleHeight
  );
  const player1PaddleHit = (
    ball.dx > 0 &&
    ball.x + ballSize >= player2.x - 2 &&
    ball.x + ballSize <= player2.x + paddleWidth + 2 &&
    ball.y + ballSize >= player2.y &&
    ball.y <= player2.y + paddleHeight
  );

  if (player2PaddleHit) {
    ball.dx = Math.min(Math.abs(ball.dx) + 3, 14);
    ball.x = player1.x + paddleWidth + 1;
    const diff = ball.y - (player1.y + paddleHeight / 2);
    ball.dy = gameMode === 'local' ? diff * 0.12 : diff * 0.1;

  } else if (player1PaddleHit) {
    ball.dx = -Math.min(Math.abs(ball.dx) + 3, 14);
    ball.x = player2.x - ballSize - 1;
    const diff = ball.y - (player2.y + paddleHeight / 2);
    ball.dy = gameMode === 'local' ? diff * 0.12 : diff * 0.1;
  }

  if (ball.x < 0) {
    gameState.player2.score++;
    resetBall();
   checkOfflineWinner();

  } else if (ball.x > canvas.width) {
    gameState.player1.score++;
    resetBall();
    checkOfflineWinner();}
}

function resetBall(): void {
  gameState.ball.x = 400;
  gameState.ball.y = 200;
  gameState.ball.dx = Math.random() > 0.5 ? 4 : -4;
  gameState.ball.dy = Math.random() > 0.5 ? 2 : -2;
}

function checkOfflineWinner(): void {
  let foundWinner = false;

  if (gameState.player1.score >= winScore) {
    gameState.winner = (gameMode === 'bot') ? (userData.username || "Sen") : "Player 1";
    foundWinner = true;
  } else if (gameState.player2.score >= winScore) {
    gameState.winner = (gameMode === 'bot') ? "Bot" : "Player 2";
    foundWinner = true;
  }

  if (foundWinner) {
    gameState.gameOver = true;
  }
}

function setupCustomizationListeners(): void {
  window.addEventListener('customizationChanged', () => {
    if (game3DRenderer) {
      game3DRenderer.updateCustomization();
    }
  });

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === 'c' && gameMode) {
      showCustomizer();
    }
  });
}

function updateScoreboard(): void {
  let player1Name: string;
  let player2Name: string;
  
  if (gameMode === 'local') {
    player1Name = 'Player 1 (W/S)';
    player2Name = 'Player 2 (↑/↓)';
  } else if (gameMode === 'bot') {
    player1Name = userData.username || "Sen";
    player2Name = 'Bot';
  } else if (gameMode === 'multiplayer') {
    player1Name = gameState.player1.username || "Player 1";
    player2Name = gameState.player2.username || "Player 2";
  } else {
    player1Name = "Player 1";
    player2Name = "Player 2";
  }
  
  const p1Score = document.getElementById('p1Score');
  const p2Score = document.getElementById('p2Score');
  if (p1Score) p1Score.textContent = `${player1Name}: ${gameState.player1.score}`;
  if (p2Score) p2Score.textContent = `${player2Name}: ${gameState.player2.score}`;
}

function render(): void {
  if (game3DRenderer) {
    game3DRenderer.updateGameState({
      player1: gameState.player1,
      player2: gameState.player2,
      ball: gameState.ball,
      gameStarted: gameState.gameStarted,
      gameOver: gameState.gameOver,
      winner: gameState.winner
    });
    
    updateScoreboard();
  } else {
    render2D();
  }
}

function render2D(): void {
  const customization = getCustomization();
  
  drawRect(0, 0, canvas.width, canvas.height, customization.backgroundColor);
  const wallThickness = 2;
  const wallColor = '#fff';
  drawRect(0, 0, canvas.width, wallThickness, wallColor);
  drawRect(0, canvas.height - wallThickness, canvas.width, wallThickness, wallColor);

  drawNet();
  
  let player1Name: string;
  let player2Name: string;
  
  if (gameMode === 'local') {
    player1Name = 'Player 1 (W/S)';
    player2Name = 'Player 2 (↑/↓)';
  } else if (gameMode === 'bot') {
    player1Name = userData.username || "Sen";
    player2Name = 'Bot';
  } else if (gameMode === 'multiplayer') {
    player1Name = gameState.player1.username || "Player 1";
    player2Name = gameState.player2.username || "Player 2";
  } else {
    player1Name = "Player 1";
    player2Name = "Player 2";
  }
  
  const p1Score = document.getElementById('p1Score');
  const p2Score = document.getElementById('p2Score');
  if (p1Score) p1Score.textContent = `${player1Name}: ${gameState.player1.score}`;
  if (p2Score) p2Score.textContent = `${player2Name}: ${gameState.player2.score}`;
  
  drawRect(gameState.player1.x, gameState.player1.y, paddleWidth, paddleHeight, customization.paddle1Color);
  drawRect(gameState.player2.x, gameState.player2.y, paddleWidth, paddleHeight, customization.paddle2Color);
  
  drawCircle(gameState.ball.x, gameState.ball.y, ballSize / 2, customization.ballColor);

  if (gameState.gameOver) {
    drawRect(canvas.width / 4, canvas.height / 3, canvas.width / 2, 100, 'rgba(0,0,0,0.75)');
    drawText(
      `${gameState.winner} kazandı!`, 
      canvas.width / 2, 
      canvas.height / 2 - 10, 
      '#fff'
    );
    
    if (gameMode !== 'multiplayer') {
      drawText(
        'Tekrar için R tuşu veya Dashboard\'a dön', 
        canvas.width / 2, 
        canvas.height / 2 + 30, 
        '#fff', 
        '18px'
      );
    } else {
      drawText(
        'Dashboard\'a dönülüyor...', 
        canvas.width / 2, 
        canvas.height / 2 + 30, 
        '#fff', 
        '18px'
      );
    }
  }

  if (gameMode && !gameState.gameOver) {
    drawText(
      'C tuşu ile özelleştir', 
      canvas.width - 100, 
      20, 
      'rgba(255,255,255,0.5)', 
      '12px'
    );
  }
}

function gameLoop(): void {
  if (gameMode === 'bot' || gameMode === 'local') {
    updateOfflineGameState();
  }
  
  movePaddle();
  render();
  requestAnimationFrame(gameLoop);
}
