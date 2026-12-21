import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { limiteInicioSesion, limiteRegistro } from '../middlewares/limiteSolicitudes.js';
import { validar } from '../middlewares/validar.js';
import { loginSchema, registroSchema } from '../schemas/auth.schema.js';

export const authRoutes = Router();

authRoutes.post('/registro', limiteRegistro, validar(registroSchema), authController.registrar);
authRoutes.post('/login', limiteInicioSesion, validar(loginSchema), authController.iniciarSesion);
