import { Router } from 'express';
import { tareaController } from '../controllers/tarea.controller.js';
import { validar } from '../middlewares/validar.js';
import { idParamSchema } from '../schemas/comunes.schema.js';
import {
  actualizarTareaSchema,
  cambiarEstadoSchema,
  crearTareaSchema,
  listarTareasSchema,
  progresoSchema,
} from '../schemas/tarea.schema.js';

export const tareaRoutes = Router();

tareaRoutes.get('/', validar(listarTareasSchema, 'query'), tareaController.listar);
tareaRoutes.get('/progreso', validar(progresoSchema, 'query'), tareaController.progreso);
tareaRoutes.post('/', validar(crearTareaSchema), tareaController.crear);
tareaRoutes.get('/:id', validar(idParamSchema, 'params'), tareaController.obtener);
tareaRoutes.put('/:id', validar(idParamSchema, 'params'), validar(actualizarTareaSchema), tareaController.actualizar);
tareaRoutes.patch('/:id/estado', validar(idParamSchema, 'params'), validar(cambiarEstadoSchema), tareaController.cambiarEstado);
tareaRoutes.delete('/:id', validar(idParamSchema, 'params'), tareaController.eliminar);
