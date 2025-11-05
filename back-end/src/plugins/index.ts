import { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { authRoutes } from '../routes/auth.route.js';
import { gameRoutes } from '../routes/game.route.js';
import multipart from '@fastify/multipart';
import chatPlugin from './chat.js';
import dotenv from 'dotenv';
dotenv.config();

export async function registerPlugins(fastify: FastifyInstance) {
  await fastify.register(cors, {
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS', 'PUT', 'PATCH', 'DELETE'],
  });

  await fastify.register(multipart);
  await fastify.register(authRoutes, { prefix: '/api' });
  await fastify.register(gameRoutes, { prefix: '/api' });
  await fastify.register(chatPlugin);

}
