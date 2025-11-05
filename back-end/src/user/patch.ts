import { FastifyRequest, FastifyReply } from 'fastify';
import { authenticateToken } from './utils.js';
import {getPassword, messagesRead, setTwoFactor, setTwoFactorSecret, setProfilePhoto, deleteUserAllTable} from './db.js'
import argon2 from 'argon2'

export async function disableTwoFactor(request : FastifyRequest, reply : FastifyReply)
{
    const payload = await authenticateToken(request, reply);
    if (!payload)
        return;

    const {password} = request.body as {password : string};
    if (!password || (password.length < 6) || (!/[A-Z]/.test(password)) ||(!/\d/.test(password)) || (!/[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/~`]/.test(password)))
        return reply.code(400).send({message: "Password must be at least 6 characters long and include an uppercase letter, a number, and a special character."});

    try {
        const user = await getPassword(payload.id);
        if (!user)
            return reply.code(400).send({message: "User not found"});
        
        const isValid = await argon2.verify(user.password, password);
        if (!isValid)
            return reply.code(400).send({message: 'Invalid password. Please try again.'});

        await setTwoFactorSecret(payload.id, "");
        await setTwoFactor(payload.id, 0);
        reply.code(200).send({message: '2FA has been turned off. You can re-enable it anytime from your account settings.'});   
    }
    catch (err : any) {
        reply.code(400).send({ message: "An error occurred. Please try again later." });
    }
}

export async function updateProfilePhoto(request : FastifyRequest, reply : FastifyReply)
{
    const payload = await authenticateToken(request, reply);
    if (!payload)
        return;

    try {
        const file = await request.file();
        if (!file || file.fieldname !== 'photo')
            return reply.status(400).send({message: 'Photo is required.'});
        if (!['image/png'].includes(file.mimetype))
            return reply.code(400).send({message: 'Invalid file type. Only PNG allowed.'});
        
        const buffer = await file.toBuffer();
        if (buffer.length > 5 * 1024 * 1024)
            return reply.status(400).send({ message: 'Image size exceeds 5MB.' });
        
        await setProfilePhoto(payload.id, buffer);
        reply.code(200).send({message: "Your profile photo was successfully updated."});
    }
    catch (err : any) {
        reply.code(400).send({ message: 'Please try again later.' });
    }
}

export async function deleteUser(request : FastifyRequest, reply : FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;
    
    const {password} = request.body as {password : string};
    if (!password || (password.length < 6) || (!/[A-Z]/.test(password)) ||(!/\d/.test(password)) || (!/[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/~`]/.test(password)))
        return reply.code(400).send({message: "Password must be at least 6 characters long and include an uppercase letter, a number, and a special character."});

    try {
        const users = await getPassword(user.id);
        if (!users)
            return reply.code(400).send({message: "User not found"});
        
        const isValid = await argon2.verify(users.password, password);
        if (!isValid)
           return reply.code(400).send({message: 'Invalid password. Please try again.'});
        
        await deleteUserAllTable(user.id);
        reply.code(200).send({message: 'User and all associated data have been successfully deleted.'});
    }
    catch (err : any) {
        reply.code(500).send({ message: 'An error occurred. Please try again later.' });
    }
}

export async function chatRead(request : FastifyRequest<{ Params: { id: number } }>, reply : FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return;

    const toUserId = Number(request.params.id);
    if (isNaN(toUserId) || toUserId <= 0)
        return reply.code(400).send({ message: "Invalid user id." });
    if (user.id === toUserId)
        return reply.code(400).send({ message: "You cannot fetch your own chat history." });

    await messagesRead(user.id, toUserId);
    return reply.code(200).send({ message: "Messages marked as read." });
}