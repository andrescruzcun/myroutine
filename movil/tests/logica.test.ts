// Pruebas de la lógica sin dependencias nativas. fetch se simula: no contactan la API real.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { alExpirarSesion, ErrorApi, establecerToken, solicitar } from '../src/api/cliente';
import { tareasApi } from '../src/api/servicios';
import { aTexto, diaDe, sumarDias } from '../src/utils/fechas';
import { correoValido, fechaValida, horaValida } from '../src/utils/validacion';

const original = globalThis.fetch;
let peticiones: { url: string; init: any }[] = [];
let expiraciones = 0;
alExpirarSesion(() => expiraciones++);

function simular(estado: number, cuerpo?: unknown) {
  globalThis.fetch = (async (url: any, init: any) => {
    peticiones.push({ url: String(url), init });
    return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado });
  }) as typeof fetch;
}

afterEach(() => {
  globalThis.fetch = original;
  peticiones = [];
  expiraciones = 0;
  establecerToken(null);
});

test('envía el token como Bearer', async () => {
  establecerToken('abc');
  simular(200, []);
  await tareasApi.listar('2026-12-27', 'pendiente');
  assert.match(peticiones[0].url, /\/tareas\?fecha=2026-12-27&estado=pendiente$/);
  assert.equal(peticiones[0].init.headers.Authorization, 'Bearer abc');
});

test('cambiar estado usa PATCH y la fecha solo si se indica', async () => {
  simular(200, {});
  await tareasApi.cambiarEstado(4, true, '2026-12-28');
  await tareasApi.cambiarEstado(5, false);
  assert.equal(peticiones[0].init.method, 'PATCH');
  assert.deepEqual(JSON.parse(peticiones[0].init.body), { completada: true, fecha: '2026-12-28' });
  assert.deepEqual(JSON.parse(peticiones[1].init.body), { completada: false });
});

test('401 con token cierra la sesión; 401 de login no', async () => {
  simular(401, { error: 'Correo o contraseña incorrectos' });
  await assert.rejects(solicitar('/auth/login'), /Correo o contraseña incorrectos/);
  assert.equal(expiraciones, 0);
  establecerToken('vencido');
  await assert.rejects(solicitar('/tareas'), ErrorApi);
  assert.equal(expiraciones, 1);
});

test('muestra los detalles de validación', async () => {
  simular(400, { error: 'Datos inválidos', detalles: [{ campo: 'hora', mensaje: 'Formato de hora HH:mm' }] });
  await assert.rejects(solicitar('/tareas'), /Formato de hora HH:mm/);
});

test('204 sin cuerpo', async () => {
  simular(204);
  assert.equal(await tareasApi.eliminar(1), undefined);
});

test('sin conexión', async () => {
  globalThis.fetch = (async () => { throw new TypeError('Network request failed'); }) as typeof fetch;
  await assert.rejects(solicitar('/tareas'), (e: ErrorApi) => e.estado === 0 && /conexión/.test(e.message));
});

test('fechas y validaciones', () => {
  assert.equal(sumarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(diaDe('2026-12-27'), 'DOMINGO');
  assert.equal(aTexto(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.ok(fechaValida('2028-02-29') && !fechaValida('2026-02-29'));
  assert.ok(horaValida('23:59') && !horaValida('24:00') && !horaValida('8:00'));
  assert.ok(correoValido('demo@myroutine.com') && !correoValido('demo@'));
});
