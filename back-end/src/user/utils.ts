import {RegisterSchema, users} from '../schemas/auth.schema.js';
import {FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { db } from './db.js';
import { eq, and, or } from 'drizzle-orm';
import jwt, { JwtPayload } from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import process from 'process';

export type RegisterBody = z.infer<typeof RegisterSchema>;

export function validateRegisterBody(body: unknown, reply : FastifyReply) 
{
    const parseResult =  RegisterSchema.safeParse(body);
    if (!parseResult.success)
    {
        reply.code(400).send({message: 'Verification error occurred', details : parseResult.error.issues[0].message});
        return (parseResult);
    }
    return (parseResult);
}

export async function checkIfUserExists(user: RegisterBody, reply: FastifyReply) : Promise<RegisterBody | null>
{
    const existing = await db.select().from(users)
    .where( or( eq(users.email, user.email), eq(users.username, user.username)));

    if (existing.length > 0)
    {
        reply.status(400).send({message: 'A user with the same email or username already exists.'});
        return (null);
    }
    return (user);
}

export async function authenticateToken(request: FastifyRequest, reply: FastifyReply) : Promise<JwtPayload | null>
{
    const authHeader = request.headers.authorization;

    if (!authHeader)
    {
        reply.code(400).send({message: "Access denied."});
        return null;
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWTsecret!) as JwtPayload;
        return (decoded);
    }
    catch {
        reply.code(401).send({message: `Invalid token.`});
        return null;
    }
}


export async function sendEmail(userEmail : string, emailSubject : string,  htmlMessage : string)
{
    const transporter = nodemailer.createTransport({host: process.env.SmtpHost, port: Number(process.env.SmtpPort), secure: true, 
        auth: {user: process.env.Email, pass: process.env.AppPass,},});
    const mailOptions = {from: `"42 Şubat Havuzu Takımı" <42subathavuzu@gmail.com> `, to: userEmail,
        subject: emailSubject, html: htmlMessage};

    try {
        const info = await transporter.sendMail(mailOptions);
    }
    catch (error) {
        throw error;
    }
}