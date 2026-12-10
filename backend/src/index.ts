// Punto de entrada del backend de MyRoutine.
import express from 'express';

const app = express();
app.use(express.json());

// Verificación de estado del servicio
app.get('/api/salud', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'myroutine-api' });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`API MyRoutine en http://localhost:${PORT}/api`));
