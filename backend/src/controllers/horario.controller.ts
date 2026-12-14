import type { Request, Response } from 'express';
import { usuarioActual } from '../middlewares/autenticacion.js';
import { horarioService } from '../services/horario.service.js';

export const horarioController = {
  async listar(req: Request, res: Response) {
    res.json(await horarioService.listar(usuarioActual(req)));
  },

  async crear(req: Request, res: Response) {
    res.status(201).json(await horarioService.crear(usuarioActual(req), res.locals.body));
  },

  async actualizar(req: Request, res: Response) {
    res.json(await horarioService.actualizar(res.locals.params.id, usuarioActual(req), res.locals.body));
  },

  async eliminar(req: Request, res: Response) {
    await horarioService.eliminar(res.locals.params.id, usuarioActual(req));
    res.status(204).end();
  },
};
