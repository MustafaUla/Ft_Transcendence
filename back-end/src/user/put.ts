import { FastifyRequest, FastifyReply } from 'fastify';
import {authenticateToken} from './utils.js';
import {getUserByPass, setPassword, updateUsers, isUserExists} from './db.js'
import { userResetSchema } from '.././schemas/auth.schema.js';
import { z } from 'zod';
import jwt, { JwtPayload } from 'jsonwebtoken';
import argon2 from 'argon2'

export type userResetBody = z.infer<typeof userResetSchema>;
export interface passBody
{
    oldPass : string,
    newPass : string,
    newPassTrue : string
};

function validatePasswords(body: passBody): string | null
{
    if (!body.oldPass || !body.newPass || !body.newPassTrue)
    {
        return ('Incorrect or incomplete password');
    }
    if (body.newPass !== body.newPassTrue)
    {
        return ('The new password must be the same as the password re-entered.');
    }
    if (body.newPass.length < 6 || !/[A-Z]/.test(body.newPass) || !/\d/.test(body.newPass) || !/[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/~`]/.test(body.newPass))
    {
        return ('The password must be at least 6 characters long and contain one capital letter, one number, and one special character.');
    }
    return (null);
}

export async function passChangeUser(request: FastifyRequest <{Body : passBody}>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;
    const body = request.body;
    const validationError = validatePasswords(body);
    if (validationError)
        return reply.code(400).send({ message: validationError });

    try {
        const currentUser = await getUserByPass(user.id);
        const isValid = await argon2.verify(currentUser!.password, body.oldPass);
        if (!isValid)
            return reply.code(400).send({message: 'Current password is incorrect'});

        const newPassword = await argon2.hash(body.newPass);
        await setPassword(user.id, newPassword);
        reply.code(200).send({message: 'Password successfully updated'});
    }
    catch (err : any) {
        return reply.code(400).send({ message: 'An error occurred. Please try again later.' });
    }
}

export async function userReset(request: FastifyRequest<{Body : userResetBody}>, reply: FastifyReply)
{
    const user = await authenticateToken(request, reply);
    if (!user)
        return ;
    
    const parseResult = userResetSchema.safeParse(request.body);
    if (!parseResult.success)
        return reply.status(400).send({ errors: parseResult.error.issues[0].message });

    const exists = await isUserExists(user.email, user.username, parseResult.data);
    if (exists)
    {
        reply.status(400).send({ message: 'A user with the same email or username already exists.' });
        return null;
    }

    await updateUsers(user.id, parseResult.data);
    const payload = {id : user.id, name : parseResult.data.name, surname :  parseResult.data.surname, username :  parseResult.data.username, email :  parseResult.data.email};
    const token = jwt.sign(payload, process.env.JWTsecret!, {expiresIn: '1h'});
    reply.code(200).send({message: 'Your profile information was successfully updated.', token});
}