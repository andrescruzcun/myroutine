import { Router } from 'express';
import { rutinaController } from '../controllers/rutina.controller.js';
import { validar } from '../middlewares/validar.js';
import { idParamSchema } from '../schemas/comunes.schema.js';
import { actualizarRutinaSchema, crearRutinaSchema } from '../schemas/rutina.schema.js';
import { plantillaTareaSchema } from '../schemas/tarea.schema.js';

export const rutinaRoutes = Router();

rutinaRoutes.get('/', rutinaController.listar);
rutinaRoutes.post('/', validar(crearRutinaSchema), rutinaController.crear);
rutinaRoutes.get('/:id', validar(idParamSchema, 'params'), rutinaController.obtener);
rutinaRoutes.put('/:id', validar(idParamSchema, 'params'), validar(actualizarRutinaSchema), rutinaController.actualizar);
rutinaRoutes.post('/:id/tareas', validar(idParamSchema, 'params'), validar(plantillaTareaSchema), rutinaController.agregarTarea);
rutinaRoutes.delete('/:id', validar(idParamSchema, 'params'), rutinaController.eliminar);
