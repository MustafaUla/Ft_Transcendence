import { FastifyRequest, FastifyReply } from 'fastify';
import {authenticateToken} from './utils.js';
import {getBlocked, getUserByPhoto, getAcceptedFriends, getPendingFriendRequests, hasUnreadMessages, isBlocked, getChatUserList, getMessageChat, getAllUsers, getUser, getSettingsTwoFactor, findUsersPrefix, getUserRecentMatches, getUserGameStats} from './db.js'


export async function profileUser(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;
    const twoFactor = await getSettingsTwoFactor(user.id);
    const profilePhoto = await getUserByPhoto(user.id);
    reply.send({authenticated: true, user: {id: user.id, name: user.name, surname: user.surname, username: user.username, email: user.email, twoFactor : twoFactor},photo : profilePhoto?.photo});
}

export async function profilePhoto(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;
    const profilePhoto = await getUserByPhoto(user.id);
    if (!profilePhoto || !profilePhoto.photo)
        return ;
    reply.header('content-type', 'image/png').send(profilePhoto.photo);
}

export async function users(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;
    const users = await getAllUsers();
    reply.code(200).send(users);
}

export async function user(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;
    const userId = Number(request.params.id);
    if (isNaN(userId))
        return reply.code(400).send({ message: 'Invalid ID' });

    const currentUser = await getUser(userId);
    if (!currentUser)
        return reply.code(400).send({message: 'User not found.'});

    const photo = await getUserByPhoto(userId);

    reply.code(200).send({user: currentUser, photo: photo?.photo});
}

interface UserSearch
{
    id : number,
    username : string;
    photo : Buffer;
}

export async function searchUser(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    const {prefix} = request.query as {prefix : string};
    if (!prefix)
        return reply.code(400).send({message: 'Search prefix cannot be empty'});
    const results: UserSearch[] = [];
    const  users = await findUsersPrefix(prefix);
    if (users.length === 0)
        return reply.code(400).send({message: 'No users found with that prefix.'});

    for (const u of users)
    {
        const photos = await getUserByPhoto(u.id);
        results.push({id : u.id, username : u.username, photo : photos?.photo as Buffer});
    }
    return reply.code(200).send(results);
}

export async function userRecentMatches(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    try {
        const recentMatches = await getUserRecentMatches(user.id, 5);
        reply.code(200).send({ matches: recentMatches });
    } catch (error) {
        console.error('Son maçlar getirilirken hata:', error);
        reply.code(500).send({ message: 'Son maçlar getirilemedi' });
    }
}

export async function userGameStats(request: FastifyRequest<{ Params?: { id?: string } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    try {
        let targetUserId = user.id;
        if (request.params?.id) {
            const paramUserId = Number(request.params.id);
            if (isNaN(paramUserId)) {
                return reply.code(400).send({ message: 'Invalid user ID' });
            }
            targetUserId = paramUserId;
        }

        const gameStats = await getUserGameStats(targetUserId);
        if (!gameStats) {
            reply.code(200).send({
                stats: {
                    totalGames: 0,
                    wonGames: 0,
                    lostGames: 0,
                    winRate: 0
                }
            });
        } else {
            reply.code(200).send({ stats: gameStats });
        }
    } catch (error) {
        console.error('Oyun istatistikleri getirilirken hata:', error);
        reply.code(500).send({ message: 'Oyun istatistikleri getirilemedi' });
    }
}

export async function getMessage(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;

    const toUserId = Number(request.params.id);
    if (isNaN(toUserId) || toUserId <= 0)
        return reply.code(400).send({ message: "Invalid user id." });

    if (user.id === toUserId)
        return reply.code(400).send({ message: "You cannot fetch your own chat history." });

    const isBlockeds = await isBlocked(user.id, toUserId);
    if (isBlockeds)
        return reply.code(400).send({ message: "You cannot send a message to this user." });

    const messages = await getMessageChat(user.id, toUserId)
    return reply.code(200).send({messages});
}

export async function getChat(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;

    const users = await getChatUserList(user.id);
    return reply.code(200).send({ users });
}

export async function chatUnread(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;

    const hasUnread = await hasUnreadMessages(user.id);
    return reply.code(200).send({ unread: hasUnread });
}

export async function friendsRequests(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;
    
    const result = await getPendingFriendRequests(user.id);
    return reply.code(200).send(result);
}

export async function friendsList(request: FastifyRequest, reply: FastifyReply)
{
	const user = await authenticateToken(request, reply);
	if (!user)
        return;

	const result = await getAcceptedFriends(user.id);
	return reply.code(200).send({friends: result});
}

export async function frinedsBlocked(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;
    const result = await getBlocked(user.id);
    reply.code(200).send(result);
}
