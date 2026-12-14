import { Router } from 'express';
import { usuarioController } from '../controllers/usuario.controller.js';

export const usuarioRoutes = Router();

usuarioRoutes.get('/me', usuarioController.perfil);
