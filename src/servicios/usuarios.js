import api from './api.js'
import { aUsuarioApi, aUsuarioFront } from './mapeadores.js'

// CRUD de usuarios: la API solo lo permite al rol ADMIN.

export async function listarUsuarios() {
  const respuesta = await api.get('/usuarios')
  return respuesta.data.map(aUsuarioFront)
}

export async function crearUsuario(usuario) {
  const respuesta = await api.post('/usuarios', aUsuarioApi(usuario))
  return aUsuarioFront(respuesta.data)
}

export async function actualizarUsuario(id, usuario) {
  const respuesta = await api.put(`/usuarios/${id}`, aUsuarioApi(usuario))
  return aUsuarioFront(respuesta.data)
}

export async function eliminarUsuario(id) {
  await api.delete(`/usuarios/${id}`)
}
