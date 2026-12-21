import { Router } from 'express';
import { saludController } from '../controllers/salud.controller.js';
import { autenticar } from '../middlewares/autenticacion.js';
import { limiteGeneral } from '../middlewares/limiteSolicitudes.js';
import { authRoutes } from './auth.routes.js';
import { horarioRoutes } from './horario.routes.js';
import { rutinaRoutes } from './rutina.routes.js';
import { tareaRoutes } from './tarea.routes.js';
import { usuarioRoutes } from './usuario.routes.js';

export const rutas = Router();

// Rutas públicas
rutas.get('/salud', saludController.verificar);
rutas.get('/salud/vivo', saludController.vivo);

// A partir de aquí aplica el límite general de solicitudes por IP
rutas.use(limiteGeneral);
rutas.use('/auth', authRoutes);

// Rutas protegidas con JWT
rutas.use('/usuarios', autenticar, usuarioRoutes);
rutas.use('/tareas', autenticar, tareaRoutes);
rutas.use('/rutinas', autenticar, rutinaRoutes);
rutas.use('/horarios', autenticar, horarioRoutes);
