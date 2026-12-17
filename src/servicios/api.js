import axios from 'axios'
import { borrarSesion, guardarSesion, leerSesion } from './sesion.js'
import { aSesion } from './mapeadores.js'

// Una sola instancia de axios para toda la aplicación.
//   · desarrollo:  http://localhost:9097/api   (.env.development)
//   · producción:  /api                        (.env.production)
const baseURL = import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL,
  timeout: 8000,
})

// Evento que App escucha para cerrar la sesión en pantalla cuando ya no se
// puede renovar (token de renovación vencido o cuenta eliminada).
export const EVENTO_SESION_EXPIRADA = 'levelup:sesion-expirada'

if (import.meta.env.DEV) {
  api.interceptors.request.use((config) => {
    console.info('→', config.method.toUpperCase(), config.baseURL + config.url, config.params ?? '')
    return config
  })
}

// Interceptor de petición: antes de que salga cada petición le agrega el
// access token (si hay sesión). Así ningún servicio tiene que acordarse de él.
api.interceptors.request.use((config) => {
  const sesion = leerSesion()
  if (sesion) {
    config.headers.Authorization = `Bearer ${sesion.accessToken}`
  }
  return config
})

// Renovación: se usa axios "pelado" (no `api`) para no pasar de nuevo por
// estos interceptores y caer en un ciclo.
let renovacionEnCurso = null

function renovarSesion(refreshToken) {
  return axios
    .post(`${baseURL}/auth/refresh`, { refreshToken }, { timeout: 8000 })
    .then((respuesta) => {
      const nueva = aSesion(respuesta.data)
      guardarSesion(nueva)
      return nueva
    })
}

// Interceptor de respuesta: si un endpoint protegido responde 401 (access token
// vencido), se renueva la sesión UNA vez y se repite la petición original.
// Si varias peticiones fallan a la vez, comparten una sola renovación.
api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const original = error.config
    const sesion = leerSesion()
    const esDeAuth = original?.url?.startsWith('/auth/')

    if (error.response?.status === 401 && original && !original._reintentada && !esDeAuth && sesion) {
      original._reintentada = true
      try {
        renovacionEnCurso ??= renovarSesion(sesion.refreshToken).finally(() => {
          renovacionEnCurso = null
        })
        const nueva = await renovacionEnCurso
        original.headers.Authorization = `Bearer ${nueva.accessToken}`
        return api(original)
      } catch (errorDeRenovacion) {
        // Solo un 401/403 del servidor significa "sesión terminada".
        // Si fue un problema de red, la sesión se conserva.
        if (errorDeRenovacion.response) {
          borrarSesion()
          window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
        }
      }
    }
    return Promise.reject(error)
  },
)

export default api
