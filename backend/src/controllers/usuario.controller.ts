import type { Request, Response } from 'express';
import { usuarioActual } from '../middlewares/autenticacion.js';
import { usuarioService } from '../services/usuario.service.js';

export const usuarioController = {
  async perfil(req: Request, res: Response) {
    res.json(await usuarioService.obtenerPerfil(usuarioActual(req)));
  },
};
