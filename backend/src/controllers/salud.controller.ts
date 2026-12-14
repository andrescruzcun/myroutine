import type { Request, Response } from 'express';
import { saludService } from '../services/salud.service.js';

export const saludController = {
  vivo(_req: Request, res: Response) {
    res.json(saludService.vivo());
  },

  async verificar(_req: Request, res: Response) {
    const salud = await saludService.verificar();
    res.status(salud.estado === 'ok' ? 200 : 503).json(salud);
  },
};
