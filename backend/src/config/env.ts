import 'dotenv/config';
import { z } from 'zod';

const esquemaEntorno = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  CORS_ORIGIN: z.string().default('*'),
  // Proxies inversos de confianza: número de saltos, true (todos) o false (ninguno)
  TRUST_PROXY: z
    .string()
    .regex(/^(true|false|\d+)$/, 'TRUST_PROXY debe ser true, false o un número entero')
    .default('true')
    .transform((v) => (v === 'true' ? true : v === 'false' ? false : Number(v))),
  ZONA_HORARIA: z.string().default('America/Bogota'),
});

const resultado = esquemaEntorno.safeParse(process.env);

if (!resultado.success) {
  const errores = resultado.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Configuración de entorno inválida:\n${errores}`);
  process.exit(1);
}

export const env = resultado.data;
