import { FastifyRequest, FastifyReply } from 'fastify';
import { OAuth2Client } from "google-auth-library";
import {getUserByEmail, addProfileBuffer, addUser, getUser, addSettings, addProfilePng} from './db.js';
import { randomUUID } from 'crypto';
import  jwt from "jsonwebtoken";
import path from 'path';
import { fileURLToPath } from 'url';
import process from 'process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const client = new OAuth2Client(process.env.GoogleClientID);
interface jwtBody
{
    jwt: string
};

async function saveProfilePictureOrDefault(picture : string | undefined, userId : number, defaultPhotoPath : string)
{
	if (!picture) {
		await addProfilePng(userId, defaultPhotoPath);
		return;
	}

	try {
		const response = await fetch(picture);
		if (response.ok) {
			const buffer = Buffer.from(await response.arrayBuffer());
			await addProfileBuffer(userId, buffer);
		}
		else
			await addProfilePng(userId, defaultPhotoPath);
	}
	catch (err) {
		await addProfilePng(userId, defaultPhotoPath);
	}
}

export async function loginWithGoogle(request: FastifyRequest, reply: FastifyReply)
{
	const { idToken } = request.body as { idToken: string };
	if (!idToken)
		return reply.status(400).send({ message: "idToken is required." });

	try
  	{
    	const ticket = await client.verifyIdToken({idToken, audience: process.env.GoogleClientID});
		const payload = ticket.getPayload();
    	if (!payload || !payload.email)
      		return reply.status(400).send({message: "Invalid Google ID token."});
		const email = payload.email;
		const name = payload.given_name || 'Unknown';
		const surname = payload.family_name || '';
		const picture = payload.picture;
		let user = await getUserByEmail(email);
		if (!user)
		{
			const generatedUsername = `${name.toLowerCase()}_${randomUUID().slice(0, 5)}`;
			const userId = await addUser(name, surname, generatedUsername, email, '');
			await addSettings(userId);
			const defaultPhotoPath = path.join(__dirname, 'default_photo', 'default.png');
			await saveProfilePictureOrDefault(picture, userId, defaultPhotoPath);
			user = await getUserByEmail(email);
		}
		const payloadJwt = {id: user!.id, username: user!.username, email: user!.email, name: user!.name, surname: user!.surname};
		const token = jwt.sign(payloadJwt, process.env.JWTsecret!, { expiresIn: '1h' });
		return reply.send({token});
	}
	catch (err) {
		console.log("token", idToken);
		console.log("babasız oe",process.env.GoogleClientID);
		return reply.status(400).send({message: "Google authentication failed."});
	}
}
