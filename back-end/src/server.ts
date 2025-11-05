import Fastify, {FastifyInstance, FastifyError, FastifyRequest, FastifyReply} from 'fastify';
import { registerPlugins } from './plugins/index.js';

const buildServer = async () => {
	const fastify = Fastify({ logger: true });

	try {
		await registerPlugins(fastify);
	}
	catch (err) {
		fastify.log.error('Plugin registration failed:', err as any);
		try {
			await fastify.close();
		}
		catch (closeErr) {
			fastify.log.error('Error while closing Fastify:', closeErr as any);
		}
		process.exit(1);
	}

	try {
		await fastify.listen({port: 3000, host: '0.0.0.0'});
		console.log('🚀 Backend API Server ready at http://localhost:3000');
		console.log('🎮 Game logic artık ayrı game server\'da çalışıyor (port 4380)');
	} catch (err) {
		fastify.log.error(err);
		process.exit(1);
	}
};

buildServer();
