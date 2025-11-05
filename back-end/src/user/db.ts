import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import {profilePhotos, messages, users, settings, passwordReset, gameMatches, gameStats, friendships} from '../schemas/auth.schema.js';
import {and, eq, like, desc, or, inArray, not, asc, ne} from 'drizzle-orm';
import fs from 'fs';

const sqlite = new Database('sqlite.db');
export const db = drizzle(sqlite);


export async function addUser(name: string, surname: string, username : string, email: string, password: string)
{
    const result = await db.insert(users).values({ name, surname, username, email, password }).run();
    return result.lastInsertRowid as number;
}

export async function deleteUserAllTable(id : number)
{
    await db.delete(profilePhotos).where(eq(profilePhotos.userId, id));
    await db.delete(settings).where(eq(settings.userId, id));
    await db.delete(passwordReset).where(eq(passwordReset.userId, id));
    await db.delete(messages).where(or(eq(messages.fromUserId, id), eq(messages.toUserId, id)));
    await db.delete(friendships).where(or(eq(friendships.requesterId, id), eq(friendships.addresseeId, id)));
    await db.delete(users).where(eq(users.id, id));
}

export async function getAllUsers()
{
    return db.select({id: users.id, username: users.username, name : users.name, surname: users.surname, mail: users.email}).from(users).all();    
}

export async function isUserExists(email: string, username: string, data : {name: string, surname: string, username: string, email: string}): Promise<boolean>
{
    if (data.email !== email)
    {
        const existingEmail = await db.select().from(users).where(eq(users.email, data.email));
        if (existingEmail.length > 0)
            return true;
    }
    if (data.username !== username)
    {
        const existingUsername = await db.select().from(users).where(eq(users.username, data.username));
        if (existingUsername.length > 0)
            return true;
    }
    return false;
}

export async function getUser(id : number)
{
    return db.select({id: users.id, username: users.username, name : users.name, surname: users.surname, email: users.email}).from(users).where(eq(users.id, id)).get();    
}

export async function getUserByEmail(email: string)
{
  return db.select().from(users).where(eq(users.email, email)).get();
}

export async function getUserByUsername(username : string)
{
    return  db.select().from(users).where(eq(users.username, username)).get();
}

export async function getUserByPass(id: number)
{
	return db.select().from(users).where(eq(users.id, id)).get();
}

export async function setPassword(id : number, newPass : string)
{
	return db.update(users).set({password: newPass}).where(eq(users.id, id)).run();
}
export async function getPassword(id: number)
{
    return db.select().from(users).where(eq(users.id , id)).get();    
}

export async function updateUsers(userId : number, data : {name: string, surname: string, username: string, email: string})
{
    db.update(users).set(data).where(eq(users.id, userId)).run();
}

export async function addProfilePng(id : number, png : string)
{
    const pngBuffer = await fs.promises.readFile(png);
    return await db.insert(profilePhotos).values({userId : id, photo : pngBuffer}).run();
}

export async function getUserByPhoto(id : number)
{
    return (db.select().from(profilePhotos).where(eq(profilePhotos.userId, id))).get();    
}

export async function setProfilePhoto(userId : number, photoBuffer : Buffer)
{
    db.update(profilePhotos).set({photo: photoBuffer}).where(eq(profilePhotos.userId, userId)).run();
}

export async function addProfileBuffer(id : number, buffer : Buffer)
{
    await db.insert(profilePhotos).values({userId : id, photo : buffer}).run();
}

export async function addSettings(id : number)
{
    await db.insert(settings).values({userId : id}).run();
}

export async function getSettingsTwoFactor(id : number) : Promise<boolean>
{
    const result = db.select({twoFactor : settings.twoFactor}).from(settings).where(eq(settings.userId, id)).get();    
    return !!result && result.twoFactor === 1;
}

export async function setTwoFactorSecret(id : number, secret : string)
{
    await db.update(settings).set({twoFactorSecret : secret}).where(eq(settings.userId, id)).run();    
}

export async function setTwoFactor(id : number, bool : number)
{
    await db.update(settings).set({twoFactor : bool}).where(eq(settings.userId, id)).run();    
}

export async function getSettingsUser(id : number)
{
    return db.select().from(settings).where(eq(settings.userId, id)).get();  
}

export async function upsertPasswordResetSecret(id : number, secret : string)
{
    const value = await db.select().from(passwordReset).where(eq(passwordReset.userId, id)).get();
    if (value)
        db.update(passwordReset).set({passwordSecret : secret}).where(eq(passwordReset.userId, id)).run();
    else
        db.insert(passwordReset).values({userId : id, passwordSecret : secret}).run();
}

export async function getPasswordResetSecret(id : number)
{
    return await db.select().from(passwordReset).where(eq(passwordReset.userId, id)).get();
}

export async function findUsersPrefix(prefix : string)
{
    return db.select().from(users).where(like(users.username, `${prefix}%`)).limit(3);
}

export async function findFriendship(firstId: number, secondId: number)
{    
    const result = await db.select().from(friendships).where(and(
        eq(friendships.requesterId, firstId), eq(friendships.addresseeId, secondId))).get();
    return result ? 1 : 0;
}

export async function addFriendship(firstId : number, secondId : number, requesterIds : number)
{
    await db.insert(friendships).values({requesterId: firstId, addresseeId: secondId,
        initiatorId: requesterIds, status: "pending"}).run();
}

export async function addGameMatch(
    player1Id: number, 
    player2Id: number, 
    player1Username: string, 
    player2Username: string,
    player1Score: number, 
    player2Score: number, 
    winnerId: number, 
    winnerUsername: string,
    gameMode: string
) {
    const playedAt = new Date().toISOString();
    return await db.insert(gameMatches).values({
        player1Id,
        player2Id,
        player1Username,
        player2Username,
        player1Score,
        player2Score,
        winnerId,
        winnerUsername,
        gameMode,
        playedAt
    }).run();
}

export async function getUserRecentMatches(userId: number, limit: number = 5) {
    return await db.select().from(gameMatches)
        .where(
            or(
                eq(gameMatches.player1Id, userId),
                eq(gameMatches.player2Id, userId)
            )
        )
        .orderBy(desc(gameMatches.playedAt))
        .limit(limit)
        .all();
}

export async function getUserGameStats(userId: number) {
    return await db.select().from(gameStats)
        .where(eq(gameStats.userId, userId))
        .get();
}

export async function updateUserGameStats(userId: number, won: boolean) {
    const existingStats = await getUserGameStats(userId);
    
    if (!existingStats) {
        const totalGames = 1;
        const wonGames = won ? 1 : 0;
        const lostGames = won ? 0 : 1;
        const winRate = Math.round((wonGames / totalGames) * 100);
        
        return await db.insert(gameStats).values({
            userId,
            totalGames,
            wonGames,
            lostGames,
            winRate
        }).run();
    } else {
        const totalGames = existingStats.totalGames + 1;
        const wonGames = existingStats.wonGames + (won ? 1 : 0);
        const lostGames = existingStats.lostGames + (won ? 0 : 1);
        const winRate = Math.round((wonGames / totalGames) * 100);
        
        return await db.update(gameStats).set({
            totalGames,
            wonGames,
            lostGames,
            winRate
        }).where(eq(gameStats.userId, userId)).run();
    }
}

export async function getAllGameStats() {
    return await db.select().from(gameStats)
        .orderBy(desc(gameStats.winRate), desc(gameStats.wonGames))
        .all();
}

export async function addMessage(fromUserId: number, toUserId: number, content: string)
{
    const [inserted] = await db.insert(messages).values({
        fromUserId, toUserId, content: content.trim(), isRead: 0,}).returning();

    const last100 = await db.select({ id: messages.id }).from(messages)
        .where(or(and(eq(messages.fromUserId, fromUserId), eq(messages.toUserId, toUserId)),
            and(eq(messages.fromUserId, toUserId), eq(messages.toUserId, fromUserId)))).orderBy(desc(messages.id)).limit(100);

    const idsToKeep = last100.map(msg => msg.id);
    await db.delete(messages).where(and(or(and(eq(messages.fromUserId, fromUserId), eq(messages.toUserId, toUserId)),
        and(eq(messages.fromUserId, toUserId), eq(messages.toUserId, fromUserId))),not(inArray(messages.id, idsToKeep))));
}

export async function getMessageChat(userId: number, otherUserId: number)
{
    return await db.select().from(messages).where(or(
        and(eq(messages.fromUserId, userId), eq(messages.toUserId, otherUserId)),
        and(eq(messages.fromUserId, otherUserId), eq(messages.toUserId, userId)))).orderBy(asc(messages.id));
}

export async function getChatUserList(userId: number)
{
    const usersList = await db.select({id: users.id, username: users.username, photo: profilePhotos.photo})
      .from(messages).innerJoin(users,
        or(
          and(eq(messages.fromUserId, userId), eq(users.id, messages.toUserId)),
          and(eq(messages.toUserId, userId), eq(users.id, messages.fromUserId))
        ))
      .innerJoin(profilePhotos, eq(profilePhotos.userId, users.id))
      .leftJoin(friendships,
        or(and(eq(friendships.requesterId, userId),
            eq(friendships.addresseeId, users.id)),
          and(
            eq(friendships.requesterId, users.id),
            eq(friendships.addresseeId, userId))
        )).where(not(or(
            eq(friendships.status, "blocked_by_requester"),
            eq(friendships.status, "blocked_by_addressee")
        )!)!);
    
    const uniqueUsers = usersList.filter((u, idx, arr) => arr.findIndex(v => v.id === u.id) === idx);
    return uniqueUsers;
}

export async function messagesRead(userId: number, otherUserId: number)
{
    await db.update(messages).set({isRead: 1})
      .where(and(eq(messages.fromUserId, otherUserId),
          eq(messages.toUserId, userId), eq(messages.isRead, 0)));
}

export async function hasUnreadMessages(userId: number): Promise<boolean>
{
    const result = await db.select({id: messages.id}).from(messages).where(
        and(eq(messages.toUserId, userId), eq(messages.isRead, 0))).limit(1);

    return result.length > 0;
}

export async function isBlocked(userId: number, targetUserId: number): Promise<boolean>
{
    const [requesterId, addresseeId] = userId < targetUserId ? [userId,   targetUserId] : [targetUserId,   userId]

    const result = await db.select({ status: friendships.status })
        .from(friendships).where(
            and(eq(friendships.requesterId, requesterId)!,
                eq(friendships.addresseeId, addresseeId)!,
            or( eq(friendships.status, 'blocked_by_requester')!,
                eq(friendships.status, 'blocked_by_addressee')!)!)!).all();

    return result.length > 0;
}

export async function getPendingFriendRequests(id : number)
{
    return await db.select({id: users.id, username: users.username, photo:profilePhotos.photo})
        .from(friendships).innerJoin(users, eq(users.id, friendships.initiatorId))
        .innerJoin(profilePhotos, eq(profilePhotos.userId, friendships.initiatorId))
        .where(and(eq(friendships.status, "pending"),
            or( eq(friendships.requesterId, id), eq(friendships.addresseeId, id)),
                ne(friendships.initiatorId, id)));
}

export async function acceptFriend(requesterId: number, addresseeId: number, userId : number)
{
    return await db.update(friendships).set({ status: "accepted" })
        .where(and(eq(friendships.requesterId, requesterId),
            eq(friendships.addresseeId, addresseeId),
            eq(friendships.status, "pending"),
            ne(friendships.initiatorId, userId)));
}

export async function rejectFriends(userId : number, requesterId: number, addresseeId: number)
{
    return await db.delete(friendships).where(
		and(eq(friendships.requesterId, requesterId),
			eq(friendships.addresseeId, addresseeId),
			eq(friendships.status, "pending"),
			ne(friendships.initiatorId, userId)));
}

export async function blockFriends(userId: number, requesterId: number, addresseeId: number): Promise<0 | 1> 
{
    const blockerStatus = userId === requesterId ? "blocked_by_requester" : "blocked_by_addressee";
	const existing = await db.select({requesterId: friendships.requesterId, addresseeId: friendships.addresseeId,
			initiatorId: friendships.initiatorId, status: friendships.status}).from(friendships).where(
			and(eq(friendships.requesterId, requesterId),eq(friendships.addresseeId, addresseeId)))
            .then(rows => rows[0] as { requesterId: number; addresseeId: number; initiatorId: number;
			status: "pending" | "accepted" | "blocked_by_requester" | "blocked_by_addressee";} | undefined);

    if (existing && ((existing.status === "blocked_by_requester" && existing.initiatorId !== userId && existing.requesterId === requesterId) ||
            (existing.status === "blocked_by_addressee" && existing.initiatorId !== userId && existing.addresseeId === addresseeId)))
	    return 0;
    
    if (existing)
    {
        await db.update(friendships).set({status: blockerStatus, initiatorId: userId})
            .where(and(eq(friendships.requesterId, requesterId),eq(friendships.addresseeId, addresseeId)));
    }
    else
    {
        await db.insert(friendships).values({requesterId,addresseeId,
            initiatorId: userId, status: blockerStatus}).run();
    }
    await db.delete(messages).where(
        or(
            and(eq(messages.fromUserId, requesterId), eq(messages.toUserId, addresseeId)),
            and(eq(messages.fromUserId, addresseeId), eq(messages.toUserId, requesterId))
        )
    );
    return 1;
}

export async function getBlocked(userId : number)
{
    return db.select({id : users.id, username: users.username, photo : profilePhotos.photo})
        .from(friendships).innerJoin(users, or(eq(users.id, friendships.requesterId),
        eq(users.id, friendships.addresseeId),)).leftJoin(profilePhotos, eq(profilePhotos.userId, users.id))
        .where(and(eq(friendships.initiatorId, userId), or(eq(friendships.status, "blocked_by_requester"),
        eq(friendships.status, "blocked_by_addressee")), ne(users.id, userId),)).all()
}

export async function getAcceptedFriends(userId: number)
{
    return await db.select({id: users.id, username: users.username, photo : profilePhotos.photo})
        .from(friendships).innerJoin(users,
        or(and(eq(friendships.requesterId, userId),
                eq(users.id, friendships.addresseeId)),
            and(eq(friendships.addresseeId, userId),
                eq(users.id, friendships.requesterId)))).innerJoin(profilePhotos,
        or(and(eq(friendships.requesterId, userId),
                eq(profilePhotos.userId, friendships.addresseeId)),
            and(eq(friendships.addresseeId, userId),
                eq(profilePhotos.userId, friendships.requesterId))))
        .where(eq(friendships.status, "accepted"));
}

export async function unfriendUsers(requesterId: number, addresseeId: number) : Promise<0 | 1>
{
    const result = await db.delete(friendships).where(
			and(eq(friendships.requesterId, requesterId),
				eq(friendships.addresseeId, addresseeId),
				eq(friendships.status, "accepted")));
                
	return result.lastInsertRowid > 0 ? 1 : 0;
}

export async function unblockFriends(userId: number, requesterId: number, addresseeId: number) : Promise<0 | 1>
{
    const friendship = await db.select({status: friendships.status,
            initiatorId: friendships.initiatorId,}).from(friendships)
            .where(and(eq(friendships.requesterId, requesterId),
                eq(friendships.addresseeId, addresseeId)))
        .then(rows => rows[0] as
        {
            status: "pending" | "accepted" | "blocked_by_requester" | "blocked_by_addressee";
            initiatorId: number;
        } | undefined);

    if (!friendship || !friendship.status.startsWith("blocked") || friendship.initiatorId !== userId)
        return 0;

    await db.delete(friendships).where(
        and(eq(friendships.requesterId, requesterId),
            eq(friendships.addresseeId, addresseeId)));

    return 1;
}
