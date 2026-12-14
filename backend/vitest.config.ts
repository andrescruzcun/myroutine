import { existsSync } from 'node:fs';
import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Las pruebas usan .env.test si existe, para no tocar la base de datos de desarrollo.
if (existsSync('.env.test')) config({ path: '.env.test', override: true, quiet: true });

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['tests/preparacion.ts'],
    env: { NODE_ENV: 'test' },
    fileParallelism: false,
    testTimeout: 15000,
  },
});
