import type { Config } from 'drizzle-kit';

const config: Config = {
  schema: './src/schemas/auth.schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  url: 'file:./sqlite.db', 
};

export default config;
