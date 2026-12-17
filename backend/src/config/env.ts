import dotenv from 'dotenv';

dotenv.config();

const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const corsOrigin = rawOrigins.includes(',')
  ? rawOrigins
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
  : rawOrigins;

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  corsOrigin,
  jwtSecret: process.env.JWT_SECRET ?? 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
};
