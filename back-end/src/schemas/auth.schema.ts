import { z } from 'zod';
import { sqliteTable, text, integer, blob, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

export const RegisterSchema = z.object({
	  name: z.string().regex(/^[a-zA-ZğüşöçıİĞÜŞÖÇ]+$/, "Name must contain only letters")
    .regex(/^(?!.*<.*?>).*$/, "Name must not contain HTML tags"),
	  surname: z.string().regex(/^[a-zA-ZğüşöçıİĞÜŞÖÇ]+$/, "Surname must contain only letters")
    .regex(/^(?!.*<.*?>).*$/, "Name must not contain HTML tags"),
	  username: z.string().min(3, "Username must be at least 3 characters long")
    .regex(/^(?!.*<.*?>).*$/, "Name must not contain HTML tags"),
	  email: z.string().email("Please enter a valid email address"),
  	password: z.string().min(6, "Password must be at least 6 characters long")
    .refine(p => /[A-Z]/.test(p), "Password must contain at least one uppercase letter")
    .refine(p => /\d/.test(p), "Password must contain at least one digit")
    .refine(p => /[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/~`]/.test(p), "Password must contain at least one special character")
});

export const userResetSchema = z.object({
    name : z.string().regex(/^[a-zA-ZğüşöçıİĞÜŞÖÇ]+$/, "Name must contain only letters")
    .regex(/^(?!.*<.*?>).*$/, "Name must not contain HTML tags"),
    surname: z.string().regex(/^[a-zA-ZğüşöçıİĞÜŞÖÇ]+$/, "Surname must contain only letters")
    .regex(/^(?!.*<.*?>).*$/, "Name must not contain HTML tags"),
	  username: z.string().min(3, "Username must be at least 3 characters long")
    .regex(/^(?!.*<.*?>).*$/, "Name must not contain HTML tags"),
	  email: z.string().email("Please enter a valid email address")
});

export const LoginSchema = z.object({
    username: z.string().optional(),
    email: z.string().optional(),
    password: z.string().min(6, "Invalid password")
})
.refine((data) => data.email || data.username,
{
    message: "Email or username is required",
});

//DB schema
export const users = sqliteTable('users',
{
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    surname: text('surname').notNull(),
    username: text('username').notNull(),
    email: text('email').notNull().unique(),
    password: text('password').notNull(),
});

export const profilePhotos = sqliteTable('profile_photos',
{
    userId: integer('user_id').notNull().primaryKey(), 
    photo: blob('photo').notNull(), 
});

export const settings = sqliteTable('settings',
{
    userId: integer('user_id').notNull().primaryKey().references(() => users.id),
    twoFactor: integer('two_factor').notNull().default(0),
    twoFactorSecret: text('two_factor_secret'),
});

export const passwordReset = sqliteTable('password_reset',
{
    userId: integer('user_id').notNull().primaryKey().references(() => users.id),
    passwordSecret: text('password_secret'),
});

export const gameMatches = sqliteTable('game_matches',
{
    id: integer('id').primaryKey({ autoIncrement: true }),
    player1Id: integer('player1_id').notNull().references(() => users.id),
    player2Id: integer('player2_id').notNull().references(() => users.id),
    player1Username: text('player1_username').notNull(),
    player2Username: text('player2_username').notNull(),
    player1Score: integer('player1_score').notNull(),
    player2Score: integer('player2_score').notNull(),
    winnerId: integer('winner_id').notNull().references(() => users.id),
    winnerUsername: text('winner_username').notNull(),
    gameMode: text('game_mode').notNull(),
    playedAt: text('played_at').notNull(),
});

export const gameStats = sqliteTable('game_stats',
{
    userId: integer('user_id').notNull().primaryKey().references(() => users.id),
    totalGames: integer('total_games').notNull().default(0),
    wonGames: integer('won_games').notNull().default(0),
    lostGames: integer('lost_games').notNull().default(0),
    winRate: integer('win_rate').notNull().default(0),
});

export const friendships = sqliteTable("friendships",
{
    id: integer("id").primaryKey({ autoIncrement: true }),
    requesterId: integer("requester_id").notNull().references(() => users.id),
    addresseeId: integer("addressee_id").notNull().references(() => users.id),
    initiatorId: integer("initiator_id").notNull().references(() => users.id),
    status: text("status", {
      enum: ["pending", "accepted", "blocked_by_requester", "blocked_by_addressee"],}).notNull(),
}, (table) => ({
    requesterAddresseeUnique: uniqueIndex("friendships_requester_addressee_unique").on(
      table.requesterId,
      table.addresseeId
    ),
  })
);

export const messages = sqliteTable("messages",
{
    id: integer("id").primaryKey({ autoIncrement: true }),
  
    fromUserId: integer("from_user_id")
      .notNull().references(() => users.id),
  
    toUserId: integer("to_user_id")
      .notNull().references(() => users.id),
    content: text("content").notNull(),
  
    isRead: integer("is_read").notNull().default(0),
  }, (table) => ({
    fromIndex: index("idx_from_user").on(table.fromUserId),
    toIndex: index("idx_to_user").on(table.toUserId),
}));
  