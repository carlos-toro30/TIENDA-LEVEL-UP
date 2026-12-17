import api from './api.js'
import { aBoletaFront } from './mapeadores.js'

// Las boletas las emite la API al confirmar un pedido; el frontend solo las consulta.

// GET /boletas/5 — el cliente solo puede ver las suyas (si no, la API responde 403).
export async function obtenerBoleta(numero) {
  const respuesta = await api.get(`/boletas/${numero}`)
  return aBoletaFront(respuesta.data)
}
