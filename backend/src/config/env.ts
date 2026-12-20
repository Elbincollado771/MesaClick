import dotenv from 'dotenv';

dotenv.config();

const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const corsOrigin = rawOrigins.includes(',')
  ? rawOrigins
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
  : rawOrigins;

const defaultFrontend = Array.isArray(corsOrigin) ? corsOrigin[0] : corsOrigin;

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  corsOrigin,
  frontendUrl: (process.env.FRONTEND_URL ?? defaultFrontend).replace(/\/$/, ''),
  jwtSecret: process.env.JWT_SECRET ?? 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'MesaClick <no-reply@mesaclick.local>',
  },
};
