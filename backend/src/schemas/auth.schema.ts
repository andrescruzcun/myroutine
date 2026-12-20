import { z } from 'zod';

export const registroSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  correo: z.email('Correo electrónico inválido').trim().toLowerCase().max(150),
  contrasena: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(72),
});

export const loginSchema = z.object({
  correo: z.email('Correo electrónico inválido').trim().toLowerCase(),
  contrasena: z.string().min(1, 'La contraseña es obligatoria').max(72),
});

export type RegistroDto = z.infer<typeof registroSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
