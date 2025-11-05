import { FastifyInstance } from 'fastify';
import {FastifyRequest, FastifyReply } from 'fastify';
import {registerUser, friendsUnblock, friendsUnfriend, friendsBlock, friendsReject, friendsAccept, chatMessage, loginUser, refreshJwt, verifyTwoFuctorLogin, twoFactor, verifyTwoFuctor, passwordReset, passwordResetVerify, passwordResetUpdate, addFriends} from '../user/post.js'
import {frinedsBlocked, profileUser, friendsList, friendsRequests, chatUnread, getChat, profilePhoto, users, user, searchUser, userRecentMatches, userGameStats, getMessage} from '../user/get.js'
import {passChangeUser, userReset} from '../user/put.js'
import {disableTwoFactor, chatRead, updateProfilePhoto, deleteUser} from '../user/patch.js'
import { loginWithGoogle } from '../user/loginWithGoogle.js'
import jwt from 'jsonwebtoken';

interface JwtPayloads
{
	twoFactorPending?: boolean;
	resetAllowed: boolean;
}

const authHook = async (request : FastifyRequest, reply : FastifyReply, done: (err?: Error) => void) =>
{
	const authHeader = request.headers.authorization;
	if (!authHeader)
	{
		reply.code(400).send({ message: 'Access denied.' });
		return done(new Error('Access denied'));
	}

	const token = authHeader.split(' ')[1];
	try
	{
		const decoded = jwt.verify(token, process.env.JWTsecret!) as unknown;
		const payload = decoded as { twoFactorPending?: boolean; resetAllowed: boolean };

		if (payload.twoFactorPending || payload.resetAllowed)
		{
			reply.code(400).send({ message: 'Access denied.' });
			return done(new Error('Access denied'));
		}
	}
	catch
	{
		reply.code(400).send({message: `Access denied.`});
		return done(new Error('Access denied'));
	}
}

export async function authRoutes(fastify: FastifyInstance)
{
	fastify.post('/register', registerUser);
	fastify.post('/login', loginUser);
	fastify.post('/login/google', loginWithGoogle);
	fastify.post('/2fa/initiate', { preHandler: authHook }, twoFactor);
	fastify.post('/2fa/verify', { preHandler: authHook }, verifyTwoFuctor);
	fastify.post('/2fa/login', verifyTwoFuctorLogin);
	fastify.post('/refreshjwt', refreshJwt);
	fastify.get('/profile', { preHandler: authHook }, profileUser);
	fastify.get('/profile/photo', { preHandler: authHook }, profilePhoto);
	fastify.get('/users', { preHandler: authHook }, users);
	fastify.get('/user/:id', { preHandler: authHook as any }, user);
	fastify.put('/passChange', { preHandler: authHook as any }, passChangeUser);
	fastify.post('/password/reset', passwordReset);
	fastify.post('/password/reset/verify', passwordResetVerify);
	fastify.post('/password/reset/update', passwordResetUpdate);
	fastify.patch('/2fa/disable', { preHandler: authHook as any }, disableTwoFactor);
	fastify.put('/user/reset', { preHandler: authHook as any }, userReset);
	fastify.patch('/profile/photo', { preHandler: authHook as any }, updateProfilePhoto);
	fastify.get('/search', { preHandler: authHook as any }, searchUser);
	fastify.delete('/user/delete', { preHandler: authHook as any }, deleteUser);
	fastify.get('/user/recent-matches', { preHandler: authHook }, userRecentMatches);
	fastify.get<{ Params: { id: string } }>('/user/game-stats', { preHandler: authHook }, userGameStats);
	fastify.get('/user/:id/game-stats', { preHandler: authHook as any }, userGameStats);
	
	fastify.post('/friends/add/:id', { preHandler: authHook as any }, addFriends);
	fastify.get('/friends/requests', { preHandler: authHook as any }, friendsRequests);
	fastify.post('/friends/accept/:id', { preHandler: authHook as any }, friendsAccept);
	fastify.post('/friends/reject/:id', { preHandler: authHook as any }, friendsReject);
	fastify.post('/friends/block/:id', { preHandler: authHook as any }, friendsBlock);
	fastify.get('/friends', { preHandler: authHook as any }, friendsList);
	fastify.post('/friends/unfriend/:id', { preHandler: authHook as any }, friendsUnfriend);
	fastify.post('/friends/unblock/:id', { preHandler: authHook as any }, friendsUnblock);
	fastify.get('/friends/blocked', { preHandler: authHook as any }, frinedsBlocked);

	fastify.post('/chat/messages/:id', { preHandler: authHook as any }, chatMessage);
	fastify.get('/chat/messages/:id', { preHandler: authHook as any }, getMessage);
	fastify.get('/chat/conversations', { preHandler: authHook as any }, getChat);
	fastify.patch('/chat/message/read/:id', { preHandler: authHook as any }, chatRead);
	fastify.get('/chat/unread', { preHandler: authHook as any }, chatUnread);

}
