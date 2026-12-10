// Punto de entrada del backend de MyRoutine.
// Instalar dependencias antes de ejecutar: npm install express && npm install -D typescript ts-node-dev @types/express @types/node
import express from 'express';

const app = express();
app.use(express.json());

// Endpoint de prueba para verificar que la API responde
app.get('/api/salud', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'myroutine-api' });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`API MyRoutine en http://localhost:${PORT}/api`));
