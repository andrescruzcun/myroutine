import type { Request, Response } from 'express';
import { usuarioActual } from '../middlewares/autenticacion.js';
import { tareaService } from '../services/tarea.service.js';

export const tareaController = {
  async listar(req: Request, res: Response) {
    res.json(await tareaService.listar(usuarioActual(req), res.locals.query));
  },

  async progreso(req: Request, res: Response) {
    res.json(await tareaService.progreso(usuarioActual(req), res.locals.query.fecha));
  },

  async obtener(req: Request, res: Response) {
    res.json(await tareaService.obtener(res.locals.params.id, usuarioActual(req)));
  },

  async crear(req: Request, res: Response) {
    res.status(201).json(await tareaService.crear(usuarioActual(req), res.locals.body));
  },

  async actualizar(req: Request, res: Response) {
    res.json(await tareaService.actualizar(res.locals.params.id, usuarioActual(req), res.locals.body));
  },

  async cambiarEstado(req: Request, res: Response) {
    res.json(await tareaService.cambiarEstado(res.locals.params.id, usuarioActual(req), res.locals.body));
  },

  async eliminar(req: Request, res: Response) {
    await tareaService.eliminar(res.locals.params.id, usuarioActual(req));
    res.status(204).end();
  },
};
