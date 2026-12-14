import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { validar } from '../middlewares/validar.js';
import { loginSchema, registroSchema } from '../schemas/auth.schema.js';

export const authRoutes = Router();

authRoutes.post('/registro', validar(registroSchema), authController.registrar);
authRoutes.post('/login', validar(loginSchema), authController.iniciarSesion);
