import api from './api.js'
import { aUsuarioFront, aSesion } from './mapeadores.js'

// POST /auth/login → { accessToken, refreshToken, usuario }
export async function iniciarSesion({ email, password }) {
  const respuesta = await api.post('/auth/login', { email, password })
  return aSesion(respuesta.data)
}

// POST /auth/registro → crea un CLIENTE y abre sesión
export async function registrarUsuario({ name, email, password }) {
  const respuesta = await api.post('/auth/registro', { nombre: name, email, password })
  return aSesion(respuesta.data)
}

// GET /auth/me → el usuario del token. Sirve para validar la sesión guardada
// al recargar la página (si el token venció, el interceptor lo renueva solo).
export async function obtenerPerfil() {
  const respuesta = await api.get('/auth/me')
  return aUsuarioFront(respuesta.data)
}

// POST /auth/logout → el servidor invalida los tokens de este usuario
// (aunque alguien los hubiera copiado, dejan de servir).
export async function cerrarSesionEnServidor() {
  await api.post('/auth/logout')
}
