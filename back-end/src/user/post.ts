import { FastifyRequest, FastifyReply } from 'fastify';
import {validateRegisterBody, sendEmail, checkIfUserExists, authenticateToken} from './utils.js';
import {addUser, unblockFriends, unfriendUsers, blockFriends, rejectFriends, acceptFriend, isBlocked, addMessage, findFriendship, addFriendship, getUser, upsertPasswordResetSecret, setPassword, getUserByUsername, addProfilePng, getUserByEmail, setTwoFactor, setTwoFactorSecret, getSettingsUser, getSettingsTwoFactor, addSettings, getPasswordResetSecret} from './db.js'
import path from 'path';
import { z } from 'zod';
import { LoginSchema } from '.././schemas/auth.schema.js';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { authenticator } from 'otplib';
import qrcode from 'qrcode';
import { fileURLToPath } from 'url';
import argon2 from 'argon2'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export type LoginBody = z.infer<typeof LoginSchema>;
interface jwtBody
{
    jwt: string
};

export async function registerUser(request : FastifyRequest, reply : FastifyReply)
{
    const result = validateRegisterBody(request.body, reply);
    if (!result.success)
        return ;

    const user = await checkIfUserExists(result.data, reply);
    if (!user)
        return;
    
    let userId: number | null = null;
    try {
        const encryptedPassword = await argon2.hash(user.password);
        userId = await addUser(user.name, user.surname, user.username, user.email, encryptedPassword);
        const defaultPhotoPath = path.join(__dirname, 'default_photo', 'default.png');
        await addSettings(userId);
        await addProfilePng(userId, defaultPhotoPath);
    }
    catch {
        if (userId !== null)
            reply.code(400).send({ message: 'An error occurred while setting your profile photo.' });
        else
            reply.code(400).send({message: 'Registration failed. Please try again later.'});
        return;
    }

    reply.send({message: `Welcome ${user.name} ${user.surname}`, });
}

export async function loginUser(request: FastifyRequest <{Body : LoginBody}>, reply: FastifyReply)
{
    const parseResult = LoginSchema.safeParse(request.body);
    if (!parseResult.success)
        return reply.status(400).send({ errors: parseResult.error.issues[0].message });

    const { email, username, password } = parseResult.data;
    const user = email ? await getUserByEmail(email) : await getUserByUsername(username!);
    if (!user)
        return reply.code(400).send({message: `user not found`});

    try {
        const isValid = await argon2.verify(user.password, password);
        if (!isValid)
            return reply.code(400).send({message: 'Invailed password'});
        
        if (await getSettingsTwoFactor(user.id))
        {
            const twoFactorPayload = {id : user.id, twoFactorPending : true};
            const twoFactorToken = jwt.sign(twoFactorPayload, process.env.JWTsecret!, {expiresIn: '3m'});
            reply.code(200).send({message: '2FA required', twoFactorToken});
            return ;
        }
        const payload = { id: user.id, username: user.username, email: user.email, name: user.name, surname: user.surname };
        const token = jwt.sign(payload, process.env.JWTsecret!, { expiresIn: '1h' });
        reply.code(200).send({token: token});
    }
    catch (err : any) {
        reply.code(400).send({ message: 'An error occurred. Please try again later.' });
    }
}

export async function refreshJwt(request: FastifyRequest<{ Body: jwtBody }>, reply: FastifyReply)
{
    if (request.body.jwt)
    {
        try
        {
            const payload = jwt.verify(request.body.jwt, process.env.JWTsecret!, {ignoreExpiration: true}) as jwt.JwtPayload;
            const {exp, iat, ...oldToken } = payload;
            const token = jwt.sign(oldToken, process.env.JWTsecret!, { expiresIn: '1h' });
            reply.code(200).send({jwt:token});
            return;
        }
        catch (err: any) {
            return reply.code(400).send({message: 'Access denied.'});
        }
    }
    reply.code(400).send({message:"Access denied."});
}

export async function twoFactor(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    try {
        const secrets = authenticator.generateSecret();
        const otpauth = authenticator.keyuri(user.email, '2FA Login', secrets);
        const qrCodeURL = await qrcode.toDataURL(otpauth);
        await setTwoFactorSecret(user.id, secrets);
        reply.send({qrCodeURL, message: 'Scan this QR code with Google Authenticator'});
    }
    catch (err : any) {
        reply.code(400).send({ message: '2FA setup failed. Please try again later.' });
    }
}

export async function verifyTwoFuctor(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    const { code } = request.body as { code: string };
    const settings = await getSettingsUser(user.id);
    if (!settings || !settings.twoFactorSecret)
        return (reply.code(400).send({message: 'Two-factor authentication has not been activated. Please scan the QR code to enable it.'}));
    
    const isValid = authenticator.check(code, settings.twoFactorSecret);
    if (!isValid)
        return (reply.code(400).send({message: 'The 2FA code is invalid or expired. Please try again.'}));

    await setTwoFactor(user.id, 1);
    reply.code(200).send({message: 'Two-factor authentication has been successfully enabled on your account.'});
}
export async function verifyTwoFuctorLogin(request: FastifyRequest, reply: FastifyReply)
{
    let user = await authenticateToken(request, reply);
    if (!user)
        return ;

    const { code } = request.body as { code: string };
    const settings = await getSettingsUser(user.id);
    if (!settings || !settings.twoFactorSecret)
        return (reply.code(400).send({message: 'Two-factor authentication has not been activated. Please scan the QR code to enable it.'}));

    const isValid = authenticator.check(code, settings.twoFactorSecret);
    if (!isValid)
        return (reply.code(400).send({message: 'The 2FA code is invalid or expired. Please try again.'}));
    user = (await getUser(user.id))!;
    const payload = {id : user.id, surname: user.surname, name: user.name, username: user.username, email: user.email}
    const newToken = jwt.sign(payload, process.env.JWTsecret!, { expiresIn: '1h' });
    reply.code(200).send({message: 'Two-factor authentication has been successfully enabled on your account.', token : newToken});
}

export async function passwordReset(request: FastifyRequest, reply: FastifyReply)
{
    const body = request.body as {email? : string; username? : string;};

    if (!body.email && !body.username)
        return (reply.code(400).send({message: "Email or Username is required."}));

    const user = body.email ? await getUserByEmail(body.email) : await getUserByUsername(body.username!);
    if (!user)
        return (reply.code(400).send({message: "User not found."}));
    
    const secrets = authenticator.generateSecret();
    await upsertPasswordResetSecret(user.id, secrets);
    const code = authenticator.generate(secrets);

    const htmlMessage = `
        <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; max-width: 480px; margin: auto; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #2c3e50;">Password Reset</h2>
        <p>Hello,</p>
        <p>Your password reset code is:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #e74c3c; margin: 20px 0; user-select: all;">${code}</p>
        <p>This code is valid for 5 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
        </div>
        `;

    try
    {
        await sendEmail(user.email, "Password Reset Instructions and Code", htmlMessage);
        reply.code(200).send({message: 'A password reset code has been sent to your email address.'});
    }
    catch (error)
    {
        reply.code(400).send({message: 'Unable to send the password reset email. Please try again later.'});
    }
}

export async function passwordResetVerify(request: FastifyRequest, reply: FastifyReply)
{
    const body = request.body as {email? : string; username? : string; code : string;};
    
    if (!body.code && (!body.email && !body.username))
        return (reply.code(400).send({message: "Email or Username is required."}));

    const user = body.email ? await getUserByEmail(body.email) : await getUserByUsername(body.username!);
    if (!user)
        return reply.code(400).send({message: 'User not found'});

    const secrets = await getPasswordResetSecret(user.id);
    if (!secrets)
        return reply.code(400).send({message: "We couldn't find an active reset code for your account."});

    authenticator.options = { window: 15 };
    const isValid = authenticator.check(body.code, secrets.passwordSecret!);
    if (!isValid)
        return reply.code(400).send({message : 'The reset code is invalid or expired. Please try again.'});

    const resetPayload = {id : user.id, resetAllowed : true};
    const resetToken = jwt.sign(resetPayload, process.env.JWTsecret!, {expiresIn: '3m'});
    reply.code(200).send({message: 'Password reset allowed', resetToken});
}

export async function passwordResetUpdate(request: FastifyRequest, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    const {password} = request.body as { password: string };
    if (!password || (password.length < 6) || (!/[A-Z]/.test(password)) ||(!/\d/.test(password)) || (!/[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/~`]/.test(password)))
        return reply.code(400).send({message: "Password must be at least 6 characters long and include an uppercase letter, a number, and a special character."});

    try {
        const newPassword = await argon2.hash(password);
        await setPassword(user.id, newPassword);
        reply.code(200).send({message: 'Password successfully updated'});
    }
    catch (err : any) {
        return reply.code(400).send({ message: 'An error occurred. Please try again later.' });
    }
}

export async function addFriends(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;

    const requesterId = user.id;
    const addresseeId = Number(request.params.id);

    if (isNaN(addresseeId) || addresseeId <= 0)
        return reply.code(400).send({ message: "Invalid friend id." });
    if (requesterId === addresseeId)
        return reply.code(400).send({ message: "You cannot send a friend request to yourself." });

    const [firstId, secondId] = requesterId < addresseeId
        ? [requesterId, addresseeId] : [addresseeId, requesterId];
    const existingFriendship = await findFriendship(firstId, secondId);

    if (existingFriendship)
        return reply.code(400).send({ message: "Friend request or friendship already exists." });

    await addFriendship(firstId, secondId, requesterId);
    return reply.code(200).send({ message: "Friend request sent successfully." });
}

export async function chatMessage(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;
  
    const toUserId = Number(request.params.id);
    if (isNaN(toUserId) || toUserId <= 0)
        return reply.code(400).send({ message: "Invalid friend id." });

    if (user.id === toUserId)
        return reply.code(400).send({message: "You cannot send a message to yourself."});

    const {content} = request.body as { content?: string };
    if (!content || content.trim() === "")
        return reply.code(400).send({message: "Message content cannot be empty."});
    
    const isBlockeds = await isBlocked(user.id, toUserId);
    if (isBlockeds)
        return reply.code(400).send({ message: "You cannot send a message to this user." });
  
    await addMessage(user.id, toUserId, content);
    return reply.code(200).send({message: 'Message sent successfully.'});
}


export async function friendsAccept(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;

    const otherId = Number(request.params.id);
    if (isNaN(otherId) || otherId <= 0 || otherId === user.id)
        return reply.code(400).send({ message: "Invalid user ID." });

    const requesterId = user.id < otherId ? user.id : otherId;
    const addresseeId = user.id > otherId ? user.id : otherId;
    const result = await acceptFriend(requesterId, addresseeId, user.id);
    if (result.changes === 0)
        return reply.code(400).send({ message: "No pending request to accept." });

    return reply.code(200).send({ message: "Friend request accepted." });
}

export async function friendsReject(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;

    const toUserId = Number(request.params.id);
    if (isNaN(toUserId) || toUserId <= 0)
        return reply.code(400).send({ message: "Invalid user id." });

    const requesterId = user.id < toUserId ? user.id : toUserId;
    const addresseeId = user.id > toUserId ? user.id : toUserId;
    const result = await rejectFriends(user.id, requesterId, addresseeId);
    if (result.changes === 0)
		return reply.code(400).send({ message: "No pending request to reject." });

	return reply.code(200).send({ message: "Friend request rejected." });
}

export async function friendsBlock(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
	const user = await authenticateToken(request, reply);
	if (!user)
		return;

	const otherId = Number(request.params.id);
	if (isNaN(otherId) || otherId <= 0 || otherId === user.id)
		return reply.code(400).send({ message: "Invalid user ID." });

    const requesterId = user.id < otherId ? user.id : otherId;
    const addresseeId = user.id > otherId ? user.id : otherId;
	const result = await blockFriends(user.id, requesterId, addresseeId);
    if (result === 0)
		return reply.code(400).send({ message: "You cannot block a user who has already blocked you." });

	return reply.code(200).send({ message: "User has been blocked." });
}

export async function friendsUnfriend(request: FastifyRequest<{ Params: { id: number } }>, reply: FastifyReply)
{
	const user = await authenticateToken(request, reply);
	if (!user)
		return;

	const otherId = Number(request.params.id);
	if (isNaN(otherId) || otherId <= 0 || otherId === user.id)
		return reply.code(400).send({ message: "Invalid user ID." });

    const [requesterId, addresseeId] = user.id < otherId
		? [user.id, otherId] : [otherId, user.id];
	const result = await unfriendUsers(requesterId, addresseeId);
	if (result === 0)
		return reply.code(400).send({ message: "You are not friends with this user." });

	return reply.code(200).send({ message: "Friend has been removed." });
}

export async function friendsUnblock(request: FastifyRequest<{Params: {id : number}}>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user) return;

    const otherId = Number(request.params.id);
    if (isNaN(otherId) || otherId <= 0 || otherId === user.id)
        return reply.code(400).send({ message: "Invalid user ID." });

    const [requesterId, addresseeId] = user.id < otherId
        ? [user.id, otherId] : [otherId, user.id];
    const result = await unblockFriends(user.id, requesterId,addresseeId);
    if (result === 0)
        return reply.code(400).send({ message: "You have not blocked this user." });

    return reply.code(200).send({ message: "User has been unblocked." });
}