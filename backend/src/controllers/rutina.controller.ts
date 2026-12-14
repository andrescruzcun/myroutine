import type { Request, Response } from 'express';
import { usuarioActual } from '../middlewares/autenticacion.js';
import { rutinaService } from '../services/rutina.service.js';

export const rutinaController = {
  async listar(req: Request, res: Response) {
    res.json(await rutinaService.listar(usuarioActual(req)));
  },

  async obtener(req: Request, res: Response) {
    res.json(await rutinaService.obtener(res.locals.params.id, usuarioActual(req)));
  },

  async crear(req: Request, res: Response) {
    res.status(201).json(await rutinaService.crear(usuarioActual(req), res.locals.body));
  },

  async actualizar(req: Request, res: Response) {
    res.json(await rutinaService.actualizar(res.locals.params.id, usuarioActual(req), res.locals.body));
  },

  async agregarTarea(req: Request, res: Response) {
    res.status(201).json(await rutinaService.agregarTarea(res.locals.params.id, usuarioActual(req), res.locals.body));
  },

  async eliminar(req: Request, res: Response) {
    await rutinaService.eliminar(res.locals.params.id, usuarioActual(req));
    res.status(204).end();
  },
};
