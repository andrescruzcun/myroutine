/** Único punto donde se define la URL base de la API. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://myroutine-api.onrender.com/api').replace(/\/+$/, '');

/** El plan gratuito de Render puede tardar cerca de un minuto en reactivarse. */
export const TIEMPO_MAXIMO_MS = 75_000;
