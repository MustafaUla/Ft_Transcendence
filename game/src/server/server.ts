import Fastify, { FastifyInstance } from 'fastify';
import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

const fastify: FastifyInstance = Fastify({logger: true });
const PORT = 4380;

// Oyun arayüzleri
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

interface GameRoom {
  id: string;
  gameState: GameState;
  players: { [socketId: string]: { playerNumber: number; socket: Socket; userId?: string; username?: string } };
  interval?: NodeJS.Timeout;
}

interface UserData {
  userId?: string;
  username?: string;
}

declare module 'socket.io' {
  interface Socket {
    userData?: UserData;
    currentRoomId?: string;
  }
}

const gameRooms: { [roomId: string]: GameRoom } = {};
const waitingPlayers: string[] = [];

const BACKEND_API_URL = 'http://backend:3000/api';

async function saveGameStatsToBackend(gameRoom: GameRoom): Promise<void> {
  const { gameState } = gameRoom;
  
  const player1Id = gameState.player1.userId ? parseInt(gameState.player1.userId) : null;
  const player2Id = gameState.player2.userId ? parseInt(gameState.player2.userId) : null;
  const winnerId = gameState.winnerId ? parseInt(gameState.winnerId) : null;
  
  console.log('🔍 SaveGameStats Debug:');
  console.log('Player1 ID:', player1Id, 'Username:', gameState.player1.username);
  console.log('Player2 ID:', player2Id, 'Username:', gameState.player2.username);
  console.log('Winner ID:', winnerId, 'Winner:', gameState.winner);
  console.log('Scores:', gameState.player1.score, '-', gameState.player2.score);
  
  if (player1Id && player2Id && winnerId) {
    try {
      const gameResult = {
        player1Id,
        player2Id,
        player1Username: gameState.player1.username || 'Kullanıcı 1',
        player2Username: gameState.player2.username || 'Kullanıcı 2',
        player1Score: gameState.player1.score,
        player2Score: gameState.player2.score,
        winnerId,
        winnerUsername: gameState.winner,
        gameMode: 'multiplayer'
      };

      await axios.post(`${BACKEND_API_URL}/game/result`, gameResult);
      console.log('📊 Oyun istatistikleri backend\'e başarıyla gönderildi');
    } catch (error) {
      console.error('❌ Oyun istatistikleri backend\'e gönderilirken hata:', error);
    }
  } else {
    console.warn('⚠️ Oyuncu ID\'leri eksik, istatistikler kaydedilmedi');
    console.warn('Player1 ID:', player1Id, 'Player2 ID:', player2Id, 'Winner ID:', winnerId);
  }
}

function createGameRoom(): GameRoom {
  const roomId = uuidv4();
  const gameRoom: GameRoom = {
    id: roomId,
    gameState: {
      player1: { x: 10, y: 160, score: 0 },
      player2: { x: 770, y: 160, score: 0 },
      ball: { x: 400, y: 200, dx: 4, dy: 4 },
      gameStarted: false,
      gameOver: false,
      winner: ""
    },
    players: {}
  };

  gameRooms[roomId] = gameRoom;
  return gameRoom;
}

function resetBall(roomId: string): void {
  const gameRoom = gameRooms[roomId];
  if (!gameRoom) return;
  
  const gameState = gameRoom.gameState;
  gameState.ball.x = 400;
  gameState.ball.y = 200;
  gameState.ball.dx = -gameState.ball.dx / Math.abs(gameState.ball.dx) * 4;
  gameState.ball.dy = 4 * (Math.random() > 0.5 ? 1 : -1);
}

function updateGame(roomId: string, io: Server): void {
  const gameRoom = gameRooms[roomId];
  if (!gameRoom || !gameRoom.gameState.gameStarted || gameRoom.gameState.gameOver) return;

  const { gameState } = gameRoom;
  const ball = gameState.ball;
  const player1 = gameState.player1;
  const player2 = gameState.player2;

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.y <= 0 || ball.y >= 390) ball.dy *= -1;

  const ballSize = 10;
  const paddleHeight = 100;
  
  if (ball.dx < 0 && ball.x <= 20 && ball.x + ballSize >= 10 && 
      ball.y + ballSize >= player1.y && ball.y <= player1.y + paddleHeight) {
    ball.dx = Math.min(Math.abs(ball.dx) + 3, 14);
    ball.dy += (Math.random() - 0.5) * 2;
    ball.x = 20; 
  }

  if (ball.dx > 0 && ball.x + ballSize >= 780 && ball.x <= 780 && 
      ball.y + ballSize >= player2.y && ball.y <= player2.y + paddleHeight) {
    ball.dx = -Math.min(Math.abs(ball.dx) + 3, 14);
    ball.dy += (Math.random() - 0.5) * 2;
    ball.x = 760; 
  }

  if (ball.x < 0) {
    gameState.player2.score++;
    checkWinner(roomId, io);
    resetBall(roomId);
  } else if (ball.x > 800) {
    gameState.player1.score++;
    checkWinner(roomId, io);
    resetBall(roomId);
  }

  io.to(roomId).emit('gameUpdate', gameState);
}

function checkWinner(roomId: string, io: Server): void {
  const gameRoom = gameRooms[roomId];
  if (!gameRoom) return;

  const { gameState } = gameRoom;
  const winScore = 3;

  if (gameState.player1.score >= winScore) {
    gameState.gameOver = true;
    const player1Name = gameState.player1.username || "Kullanıcı 1";
    gameState.winner = player1Name;
    
    if (gameState.player1.userId) {
      gameState.winnerId = gameState.player1.userId;
    }
    
    console.log('🏆 ================ MAÇI BİTTİ ================');
    console.log(`🎯 Kazanan: ${gameState.winner} (Player 1)`);
    console.log(`📊 Final Skor: ${gameState.player1.score} - ${gameState.player2.score}`);
    console.log(`🏪 Oda: ${roomId}`);
    console.log('==========================================');

    saveGameStatsToBackend(gameRoom);

    io.to(roomId).emit('gameOver', {
      winner: gameState.winner,
      winnerId: gameState.winnerId,
      score: {
        player1: gameState.player1.score,
        player2: gameState.player2.score
      }
    });

    if (gameRoom.interval) {
      clearInterval(gameRoom.interval);
    }
    
    setTimeout(() => {
      Object.keys(gameRoom.players).forEach(socketId => {
        const playerSocket = gameRoom.players[socketId].socket;
        if (playerSocket) {
          playerSocket.leave(roomId);
          playerSocket.currentRoomId = undefined;
        }
      });
      
      stopGame(roomId);
      console.log(`🔒 Oda kapatıldı: ${roomId} (Normal oyun sonu)`);
    }, 3500);

  } else if (gameState.player2.score >= winScore) {
    gameState.gameOver = true;
    const player2Name = gameState.player2.username || "Kullanıcı 2";
    gameState.winner = player2Name;
    
    if (gameState.player2.userId) {
      gameState.winnerId = gameState.player2.userId;
    }
    
    console.log('🏆 ================ MAÇI BİTTİ ================');
    console.log(`🎯 Kazanan: ${gameState.winner} (Player 2)`);
    console.log(`📊 Final Skor: ${gameState.player1.score} - ${gameState.player2.score}`);
    console.log(`🏪 Oda: ${roomId}`);
    console.log('==========================================');

    saveGameStatsToBackend(gameRoom);

    io.to(roomId).emit('gameOver', {
      winner: gameState.winner,
      winnerId: gameState.winnerId,
      score: {
        player1: gameState.player1.score,
        player2: gameState.player2.score
      }
    });
    
    if (gameRoom.interval) {
      clearInterval(gameRoom.interval);
    }
    
    setTimeout(() => {
      Object.keys(gameRoom.players).forEach(socketId => {
        const playerSocket = gameRoom.players[socketId].socket;
        if (playerSocket) {
          playerSocket.leave(roomId);
          playerSocket.currentRoomId = undefined;
        }
      });
      
      stopGame(roomId);
      console.log(`🔒 Oda kapatıldı: ${roomId} (Normal oyun sonu)`);
    }, 3500);
  }
}

function stopGame(roomId: string): void {
  const gameRoom = gameRooms[roomId];
  if (!gameRoom) return;

  if (gameRoom.interval) {
    clearInterval(gameRoom.interval);
  }

  delete gameRooms[roomId];
}

function matchPlayer(socket: Socket, userData: UserData, io: Server): void {
  const userId = userData.userId || null;
  const username = userData.username || `Kullanıcı ${socket.id.substring(0, 5)}`;
  
  if (waitingPlayers.length === 0) {
    waitingPlayers.push(socket.id);
    socket.emit('waitingForOpponent', { message: 'Rakip aranıyor...' });
  } else {
    const opponentSocketId = waitingPlayers.shift()!;
    const opponentSocket = io.sockets.sockets.get(opponentSocketId);
    
    if (!opponentSocket) {
      waitingPlayers.push(socket.id);
      socket.emit('waitingForOpponent', { message: 'Rakip aranıyor...' });
      return;
    }
    
    const gameRoom = createGameRoom();
    
    socket.join(gameRoom.id);
    opponentSocket.join(gameRoom.id);
    
    const opponentUserData = opponentSocket.userData || {};
    gameRoom.players[opponentSocketId] = { 
      playerNumber: 1, 
      socket: opponentSocket,
      userId: opponentUserData.userId,
      username: opponentUserData.username || `Kullanıcı 1`
    };
    
    gameRoom.players[socket.id] = { 
      playerNumber: 2, 
      socket: socket,
      userId: userId || undefined,
      username: username
    };
    
    gameRoom.gameState.player1.userId = opponentUserData.userId;
    gameRoom.gameState.player1.username = opponentUserData.username || 'Kullanıcı 1';
    gameRoom.gameState.player2.userId = userId || undefined;
    gameRoom.gameState.player2.username = username;
    
    const opponentUserName = opponentUserData.username || 'Rakip';
    
    socket.emit('playerAssigned', { 
      playerNumber: 2, 
      roomId: gameRoom.id,
      opponent: opponentUserName 
    });
    
    opponentSocket.emit('playerAssigned', { 
      playerNumber: 1, 
      roomId: gameRoom.id,
      opponent: username 
    });
    
    socket.currentRoomId = gameRoom.id;
    opponentSocket.currentRoomId = gameRoom.id;
    

    gameRoom.gameState.gameStarted = true;
    io.to(gameRoom.id).emit('gameStarted');
    
    console.log('🎮 =============== YENİ MAÇI ===============');
    console.log(`👤 Player 1: ${opponentUserData.username || 'Kullanıcı 1'} (${opponentSocketId})`);
    console.log(`👤 Player 2: ${username} (${socket.id})`);
    console.log(`🏪 Oda: ${gameRoom.id}`);
    console.log(`⏰ Başlangıç: ${new Date().toLocaleString('tr-TR')}`);
    console.log('==========================================');


    gameRoom.interval = setInterval(() => updateGame(gameRoom.id, io), 1000 / 60);
  }
}

function registerGameHandler(socket: Socket, io: Server) {
  console.log(`🔌 Yeni oyuncu bağlandı: ${socket.id}`);
  
  socket.on('sendUserData', (data: UserData) => {
    socket.userData = data;
    console.log(`👤 Kullanıcı bilgisi alındı:`, data);
    console.log(`👤 Username: ${data.username || 'Anonim'} (ID: ${data.userId || 'Yok'})`);
    matchPlayer(socket, data, io);
  });
  
  socket.on('cancelMatchmaking', () => {
    console.log(`Kullanıcı eşleştirmeyi iptal etti: ${socket.id}`);
    
    const waitingIndex = waitingPlayers.indexOf(socket.id);
    if (waitingIndex !== -1) {
      waitingPlayers.splice(waitingIndex, 1);
      console.log(`Kullanıcı bekleme listesinden kaldırıldı: ${socket.id}`);
    }
  });

  socket.on('playerMove', (data: { playerNumber: number, y: number }) => {
    const roomId = socket.currentRoomId;
    if (!roomId) return;
    
    const gameRoom = gameRooms[roomId];
    if (!gameRoom) return;

    if (data.playerNumber === 1) {
      gameRoom.gameState.player1.y = Math.max(0, Math.min(320, data.y));
    } else if (data.playerNumber === 2) {
      gameRoom.gameState.player2.y = Math.max(0, Math.min(320, data.y));
    }
  });

  socket.on('escapePressed', () => {
    const roomId = socket.currentRoomId;
    if (!roomId) return;
    
    const gameRoom = gameRooms[roomId];
    if (!gameRoom) return;

    const playerInfo = gameRoom.players[socket.id];
    if (!playerInfo) return;

    console.log(`🔴 ESC basıldı - Player ${playerInfo.playerNumber} oyundan ayrılıyor (Oda: ${roomId})`);

    const otherPlayerId = Object.keys(gameRoom.players).find(id => id !== socket.id);
    
    if (otherPlayerId) {
      const otherPlayerInfo = gameRoom.players[otherPlayerId];
      const otherPlayerNumber = otherPlayerInfo.playerNumber;
      const otherPlayer = otherPlayerNumber === 1 ? gameRoom.gameState.player1 : gameRoom.gameState.player2;
      
      if (playerInfo.playerNumber === 1) {
        gameRoom.gameState.player1.score = 0;
        gameRoom.gameState.player2.score = 3;
        gameRoom.gameState.winnerId = gameRoom.gameState.player2.userId;
        gameRoom.gameState.winner = gameRoom.gameState.player2.username || 'Kullanıcı 2';
      } else {
        gameRoom.gameState.player1.score = 3;
        gameRoom.gameState.player2.score = 0;
        gameRoom.gameState.winnerId = gameRoom.gameState.player1.userId;
        gameRoom.gameState.winner = gameRoom.gameState.player1.username || 'Kullanıcı 1';
      }
      
      gameRoom.gameState.gameOver = true;
      const otherPlayerName = gameRoom.gameState.winner;
      
      console.log(`🏆 ESC sonucu - Kazanan: ${otherPlayerName} (3-0)`);
      
      saveGameStatsToBackend(gameRoom);
      
      io.to(roomId).emit('gameEndedByEscape', {
        winner: `${otherPlayerName} Kazandı! (Rakip oyundan ayrıldı)`,
        leftPlayerNumber: playerInfo.playerNumber,
        winnerId: otherPlayer.userId,
        score: {
          player1: gameRoom.gameState.player1.score,
          player2: gameRoom.gameState.player2.score
        }
      });
    }
    
    if (gameRoom.interval) {
      clearInterval(gameRoom.interval);
    }
    
    setTimeout(() => {
      Object.keys(gameRoom.players).forEach(socketId => {
        const playerSocket = gameRoom.players[socketId].socket;
        if (playerSocket) {
          playerSocket.leave(roomId);
          playerSocket.currentRoomId = undefined;
        }
      });
      
      stopGame(roomId);
      console.log(`🔒 Oda kapatıldı: ${roomId} (ESC ile oyun sonu)`);
    }, 3500);
    
    socket.leave(roomId);
    socket.currentRoomId = undefined;
    
    const waitingIndex = waitingPlayers.indexOf(socket.id);
    if (waitingIndex !== -1) {
      waitingPlayers.splice(waitingIndex, 1);
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Oyuncu bağlantısı kesildi: ${socket.id}`);
    const waitingIndex = waitingPlayers.indexOf(socket.id);
    if (waitingIndex !== -1) {
      waitingPlayers.splice(waitingIndex, 1);
    }
    
    const roomId = socket.currentRoomId;
    if (roomId) {
      const gameRoom = gameRooms[roomId];
      if (gameRoom) {
        const playerInfo = gameRoom.players[socket.id];
        delete gameRoom.players[socket.id];
        
        if (playerInfo && gameRoom.gameState.gameStarted && !gameRoom.gameState.gameOver) {
          const otherPlayerId = Object.keys(gameRoom.players)[0];
          
          if (otherPlayerId) {
            const otherPlayerInfo = gameRoom.players[otherPlayerId];
            const otherPlayerNumber = otherPlayerInfo.playerNumber;
            const otherPlayer = otherPlayerNumber === 1 ? gameRoom.gameState.player1 : gameRoom.gameState.player2;
            
            if (playerInfo.playerNumber === 1) {
              gameRoom.gameState.player1.score = 0;
              gameRoom.gameState.player2.score = 3;
              gameRoom.gameState.winnerId = gameRoom.gameState.player2.userId;
              gameRoom.gameState.winner = gameRoom.gameState.player2.username || 'Kullanıcı 2';
            } else {
              gameRoom.gameState.player1.score = 3;
              gameRoom.gameState.player2.score = 0;
              gameRoom.gameState.winnerId = gameRoom.gameState.player1.userId;
              gameRoom.gameState.winner = gameRoom.gameState.player1.username || 'Kullanıcı 1';
            }
            
            gameRoom.gameState.gameOver = true;
            const otherPlayerName = gameRoom.gameState.winner;
            
            console.log(`🔌 Disconnect sonucu - Kazanan: ${otherPlayerName} (3-0)`);
            
            saveGameStatsToBackend(gameRoom);
            
            io.to(roomId).emit('gameEndedByEscape', {
              winner: `${otherPlayerName} Kazandı! (Rakip bağlantısı kesildi)`,
              leftPlayerNumber: playerInfo.playerNumber,
              winnerId: otherPlayer.userId,
              score: {
                player1: gameRoom.gameState.player1.score,
                player2: gameRoom.gameState.player2.score
              }
            });
            
            if (gameRoom.interval) {
              clearInterval(gameRoom.interval);
            }
            
            setTimeout(() => {
              stopGame(roomId);
              console.log(`🔒 Oda kapatıldı: ${roomId} (Disconnect ile oyun sonu)`);
            }, 3500);
          }
        }
        
        if (Object.keys(gameRoom.players).length === 0) {
          stopGame(roomId);
        }
      }
    }
  });
}

async function setupServer() {
  fastify.get('/health', async (request, reply) => {
    return { status: 'OK', service: 'Game Service', port: PORT };
  });

  fastify.get('/stats', async (request, reply) => {
    return {
      activeRooms: Object.keys(gameRooms).length,
      waitingPlayers: waitingPlayers.length,
      totalConnections: Object.values(gameRooms).reduce((total, room) => total + Object.keys(room.players).length, 0)
    };
  });
}

setupServer();

const server = fastify.server;
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log(`🎮 Game Service - Socket connected: ${socket.id}`);
  registerGameHandler(socket, io);
});

const start = async (): Promise<void> => {
  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🚀 Game Service çalışıyor: http://localhost:${PORT}`);
    console.log(`🎮 Socket.IO Game Server aktif: Port ${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
