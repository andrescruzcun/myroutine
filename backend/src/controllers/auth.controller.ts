import type { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';

export const authController = {
  async registrar(_req: Request, res: Response) {
    res.status(201).json(await authService.registrar(res.locals.body));
  },

  async iniciarSesion(_req: Request, res: Response) {
    res.json(await authService.iniciarSesion(res.locals.body));
  },
};
