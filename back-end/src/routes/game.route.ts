import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { addGameMatch, updateUserGameStats } from '../user/db.js';

interface GameResultBody {
  player1Id: number;
  player2Id: number;
  player1Username: string;
  player2Username: string;
  player1Score: number;
  player2Score: number;
  winnerId: number;
  winnerUsername: string;
  gameMode: string;
}

export async function gameRoutes(fastify: FastifyInstance) {

  fastify.post('/game/result', async (request: FastifyRequest<{ Body: GameResultBody }>, reply: FastifyReply) => {
    try {
      const {
        player1Id,
        player2Id,
        player1Username,
        player2Username,
        player1Score,
        player2Score,
        winnerId,
        winnerUsername,
        gameMode
      } = request.body;

      console.log('🎮 Game result received from Game Server:');
      console.log('Player1:', player1Id, player1Username, 'Score:', player1Score);
      console.log('Player2:', player2Id, player2Username, 'Score:', player2Score);
      console.log('Winner:', winnerId, winnerUsername);

      await addGameMatch(
        player1Id,
        player2Id,
        player1Username,
        player2Username,
        player1Score,
        player2Score,
        winnerId,
        winnerUsername,
        gameMode
      );

      await updateUserGameStats(player1Id, winnerId === player1Id);
      await updateUserGameStats(player2Id, winnerId === player2Id);

      console.log('📊 Game stats successfully saved to database');

      return { 
        success: true, 
        message: 'Game result saved successfully' 
      };
    } catch (error) {
      console.error('❌ Error saving game result:', error);
      reply.status(500);
      return { 
        success: false, 
        error: 'Failed to save game result' 
      };
    }
  });

  fastify.get('/game/health', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const response = await fetch('http://localhost:4380/health');
      const data = await response.json();
      
      return {
        success: true,
        gameServer: data
      };
    } catch (error) {
      reply.status(503);
      return {
        success: false,
        error: 'Game server is not available'
      };
    }
  });

  fastify.get('/game/stats', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const response = await fetch('http://localhost:4380/stats');
      const data = await response.json();
      
      return {
        success: true,
        stats: data
      };
    } catch (error) {
      reply.status(503);
      return {
        success: false,
        error: 'Game server stats not available'
      };
    }
  });
}
