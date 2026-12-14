import { Router } from 'express';
import { horarioController } from '../controllers/horario.controller.js';
import { validar } from '../middlewares/validar.js';
import { idParamSchema } from '../schemas/comunes.schema.js';
import { actualizarHorarioSchema, crearHorarioSchema } from '../schemas/horario.schema.js';

export const horarioRoutes = Router();

horarioRoutes.get('/', horarioController.listar);
horarioRoutes.post('/', validar(crearHorarioSchema), horarioController.crear);
horarioRoutes.put('/:id', validar(idParamSchema, 'params'), validar(actualizarHorarioSchema), horarioController.actualizar);
horarioRoutes.delete('/:id', validar(idParamSchema, 'params'), horarioController.eliminar);
