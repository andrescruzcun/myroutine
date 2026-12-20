import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { env } from '../src/config/env.js';
import { prisma } from '../src/config/prisma.js';

const api = request(app);
const correo = `prueba.${Date.now()}@myroutine.test`;
const contrasena = 'Clave-Segura-2026';
let token = '';
const auth = () => ({ Authorization: `Bearer ${token}` });

// 2026-12-14 es lunes y 2026-12-15 es martes.
const LUNES = '2026-12-14';
const MARTES = '2026-12-15';

beforeAll(async () => {
  await api.post('/api/auth/registro').send({ nombre: 'Usuario Prueba', correo, contrasena }).expect(201);
  const respuesta = await api.post('/api/auth/login').send({ correo, contrasena }).expect(200);
  token = respuesta.body.token;
});

afterAll(async () => {
  await prisma.usuario.deleteMany({ where: { correo } });
  await prisma.$disconnect();
});

describe('Salud y autenticación', () => {
  it('reporta el estado del servicio y de la base de datos', async () => {
    const r = await api.get('/api/salud').expect(200);
    expect(r.body).toMatchObject({ estado: 'ok', baseDatos: 'conectada' });
  });

  it('responde la verificación de actividad sin consultar la base de datos', async () => {
    const r = await api.get('/api/salud/vivo').expect(200);
    expect(r.body).toMatchObject({ estado: 'ok', servicio: 'myroutine-api' });
    expect(r.body).not.toHaveProperty('baseDatos');
  });

  it('rechaza un correo ya registrado', async () => {
    await api.post('/api/auth/registro').send({ nombre: 'Otro', correo, contrasena }).expect(409);
  });

  it('rechaza credenciales incorrectas', async () => {
    await api.post('/api/auth/login').send({ correo, contrasena: 'incorrecta' }).expect(401);
  });

  it('exige token en las rutas protegidas', async () => {
    await api.get('/api/tareas').expect(401);
    await api.get('/api/tareas').set({ Authorization: 'Bearer token-falso' }).expect(401);
  });

  it('devuelve el perfil sin la contraseña', async () => {
    const r = await api.get('/api/usuarios/me').set(auth()).expect(200);
    expect(r.body.correo).toBe(correo);
    expect(r.body).not.toHaveProperty('contrasena');
  });
});

describe('Tareas puntuales', () => {
  let id = 0;

  it('valida los datos de entrada', async () => {
    const r = await api.post('/api/tareas').set(auth()).send({ titulo: '', fecha: '2026-13-40', hora: '25:00' }).expect(400);
    expect(r.body.detalles.map((d: { campo: string }) => d.campo)).toEqual(expect.arrayContaining(['titulo', 'fecha', 'hora']));
  });

  it('crea una tarea con prioridad MEDIA por defecto', async () => {
    const r = await api.post('/api/tareas').set(auth()).send({ titulo: 'Estudiar', fecha: LUNES, hora: '19:00' }).expect(201);
    expect(r.body).toMatchObject({ titulo: 'Estudiar', fecha: LUNES, prioridad: 'MEDIA', completada: false, tipo: 'PUNTUAL' });
    id = r.body.id;
  });

  it('marca la tarea como completada y la devuelve a pendiente', async () => {
    await api.patch(`/api/tareas/${id}/estado`).set(auth()).send({ completada: true }).expect(200);
    const r = await api.patch(`/api/tareas/${id}/estado`).set(auth()).send({ completada: false }).expect(200);
    expect(r.body.completada).toBe(false);
  });

  it('edita la tarea', async () => {
    const r = await api.put(`/api/tareas/${id}`).set(auth()).send({ prioridad: 'ALTA' }).expect(200);
    expect(r.body.prioridad).toBe('ALTA');
  });
});

describe('Rutinas con cumplimiento por fecha', () => {
  let rutinaId = 0;
  let tareaRutinaId = 0;

  it('crea una rutina con sus tareas plantilla', async () => {
    const r = await api
      .post('/api/rutinas')
      .set(auth())
      .send({ nombre: 'Mañana', dias: ['LUNES', 'MARTES'], tareas: [{ titulo: 'Ejercicio', hora: '06:00' }] })
      .expect(201);
    rutinaId = r.body.id;
    tareaRutinaId = r.body.tareas[0].id;
  });

  it('muestra la tarea de rutina en los días configurados', async () => {
    const r = await api.get(`/api/tareas?fecha=${LUNES}`).set(auth()).expect(200);
    expect(r.body.find((t: { id: number }) => t.id === tareaRutinaId)).toMatchObject({ tipo: 'RUTINA', fecha: LUNES, completada: false });
  });

  it('registra el cumplimiento solo en la fecha indicada', async () => {
    await api.patch(`/api/tareas/${tareaRutinaId}/estado`).set(auth()).send({ completada: true, fecha: LUNES }).expect(200);

    const lunes = await api.get(`/api/tareas?fecha=${LUNES}`).set(auth());
    const martes = await api.get(`/api/tareas?fecha=${MARTES}`).set(auth());
    expect(lunes.body.find((t: { id: number }) => t.id === tareaRutinaId).completada).toBe(true);
    expect(martes.body.find((t: { id: number }) => t.id === tareaRutinaId).completada).toBe(false);
  });

  it('rechaza marcar la rutina en un día que no le corresponde', async () => {
    await api.patch(`/api/tareas/${tareaRutinaId}/estado`).set(auth()).send({ completada: true, fecha: '2026-12-16' }).expect(400);
  });

  it('calcula el progreso del día con tareas puntuales y de rutina', async () => {
    const r = await api.get(`/api/tareas/progreso?fecha=${LUNES}`).set(auth()).expect(200);
    expect(r.body).toEqual({ fecha: LUNES, total: 2, completadas: 1, porcentaje: 50 });
  });

  it('elimina la rutina junto con sus tareas', async () => {
    await api.delete(`/api/rutinas/${rutinaId}`).set(auth()).expect(204);
    await api.get(`/api/tareas/${tareaRutinaId}`).set(auth()).expect(404);
  });
});

describe('Horarios', () => {
  let id = 0;

  it('rechaza un bloque con hora de fin anterior a la de inicio', async () => {
    await api.post('/api/horarios').set(auth()).send({ dia: 'LUNES', horaInicio: '10:00', horaFin: '09:00', actividad: 'Clase' }).expect(400);
  });

  it('crea, edita y elimina un bloque', async () => {
    const creado = await api.post('/api/horarios').set(auth()).send({ dia: 'LUNES', horaInicio: '07:00', horaFin: '09:00', actividad: 'Clase' }).expect(201);
    id = creado.body.id;
    const editado = await api.put(`/api/horarios/${id}`).set(auth()).send({ horaFin: '10:00' }).expect(200);
    expect(editado.body.horaFin).toBe('10:00');
    await api.put(`/api/horarios/${id}`).set(auth()).send({ horaFin: '06:00' }).expect(400);
    await api.delete(`/api/horarios/${id}`).set(auth()).expect(204);
  });
});

describe('Aislamiento entre usuarios', () => {
  it('no permite acceder a recursos de otro usuario', async () => {
    const otro = `otro.${Date.now()}@myroutine.test`;
    await api.post('/api/auth/registro').send({ nombre: 'Otro', correo: otro, contrasena }).expect(201);
    const { body } = await api.post('/api/auth/login').send({ correo: otro, contrasena });
    const ajena = await api.post('/api/tareas').set({ Authorization: `Bearer ${body.token}` }).send({ titulo: 'Privada', fecha: LUNES }).expect(201);

    await api.get(`/api/tareas/${ajena.body.id}`).set(auth()).expect(404);
    await api.delete(`/api/tareas/${ajena.body.id}`).set(auth()).expect(404);
    await prisma.usuario.deleteMany({ where: { correo: otro } });
  });
});

describe('Medidas de seguridad', () => {
  it('rechaza tokens firmados con un algoritmo distinto de HS256', async () => {
    const sinFirma = jwt.sign({}, '', { algorithm: 'none', subject: '1' });
    await api.get('/api/usuarios/me').set({ Authorization: `Bearer ${sinFirma}` }).expect(401);
    const hs512 = jwt.sign({}, env.JWT_SECRET, { algorithm: 'HS512', subject: '1' });
    await api.get('/api/usuarios/me').set({ Authorization: `Bearer ${hs512}` }).expect(401);
  });

  it('evita el almacenamiento en caché de las respuestas de la API', async () => {
    const r = await api.get('/api/usuarios/me').set(auth()).expect(200);
    expect(r.headers['cache-control']).toBe('no-store');
  });

  it('responde 413 cuando el cuerpo supera el tamaño permitido', async () => {
    const r = await api.post('/api/tareas').set(auth()).send({ titulo: 'x'.repeat(200 * 1024) }).expect(413);
    expect(r.body).toHaveProperty('error');
  });

  it('no limita los inicios de sesión exitosos', async () => {
    for (let i = 0; i < 12; i++) {
      await api.post('/api/auth/login').send({ correo, contrasena }).expect(200);
    }
  });

  it('bloquea con 429 tras repetidos intentos fallidos de inicio de sesión', async () => {
    let ultimo = 0;
    for (let i = 0; i < 11; i++) {
      ultimo = (await api.post('/api/auth/login').send({ correo, contrasena: 'incorrecta' })).status;
    }
    expect(ultimo).toBe(429);
  });
});
