// Compila el cliente web sin modificarlo y lo deja en escritorio/renderer
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const web = fileURLToPath(new URL('../../web', import.meta.url))
const salida = fileURLToPath(new URL('../renderer', import.meta.url))
const apiUrl = process.env.MYROUTINE_API_URL || 'https://myroutine-api.onrender.com/api'
const opciones = { cwd: web, stdio: 'inherit', env: { ...process.env, VITE_API_URL: apiUrl } }

execSync('npm ci', opciones)
execSync(`npx vite build --base=./ --outDir "${salida}" --emptyOutDir`, opciones)
writeFileSync(`${salida}/config.json`, JSON.stringify({ apiUrl }))
