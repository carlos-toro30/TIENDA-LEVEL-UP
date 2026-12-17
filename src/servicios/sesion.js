// Sesión del usuario guardada en el navegador.
//
// Se guarda en localStorage para que sobreviva a recargas de página y a cerrar
// la pestaña. Solo contiene los dos tokens y el usuario (nombre, correo, rol):
// NUNCA la contraseña. Se borra al cerrar sesión o cuando el servidor rechaza
// el token de renovación.
const CLAVE = 'levelup-sesion'

export function leerSesion() {
  try {
    const valor = localStorage.getItem(CLAVE)
    const sesion = valor ? JSON.parse(valor) : null
    return sesion?.accessToken && sesion?.refreshToken && sesion?.usuario ? sesion : null
  } catch {
    return null
  }
}

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE, JSON.stringify(sesion))
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE)
}

// Lee la fecha de vencimiento (claim "exp", en segundos) de un JWT.
// Es solo una ayuda para la interfaz: quien decide si el token vale es el servidor.
export function vencimientoDeToken(token) {
  try {
    const carga = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(carga)).exp * 1000
  } catch {
    return 0
  }
}

export function tokenVigente(token, margenMs = 0) {
  return vencimientoDeToken(token) - margenMs > Date.now()
}
