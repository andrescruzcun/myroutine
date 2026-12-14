import { execSync } from 'node:child_process';

// Aplica las migraciones pendientes en la base de datos de pruebas antes de ejecutar la suite.
export default function preparar() {
  execSync('npx prisma migrate deploy', { stdio: 'ignore', env: process.env });
}
