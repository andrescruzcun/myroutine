import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { manejarErrores, rutaNoEncontrada } from './middlewares/manejoErrores.js';
import { rutas } from './routes/index.js';

export const app = express();

// Proxies inversos de confianza, necesarios para obtener la IP del cliente desde X-Forwarded-For.
app.set('trust proxy', env.TRUST_PROXY);

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(',').map((o) => o.trim()) }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use('/api', rutas);

app.use(rutaNoEncontrada);
app.use(manejarErrores);
