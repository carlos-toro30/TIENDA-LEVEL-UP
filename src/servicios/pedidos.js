import api from './api.js'
import { aEnvioApi, aPedidoFront } from './mapeadores.js'

// POST /pedidos — requiere sesión. Envía solo qué producto y cuántas unidades
// (y el cupón, si hay). El precio no viaja: el servidor lo busca en su base de
// datos, descuenta el stock y calcula el total. Nunca se confía en un precio
// que viene del navegador.
//
// `envio` son los datos de despacho del checkout (nombre, correo, teléfono,
// región, comuna, dirección e indicaciones). El servidor los valida y los
// guarda junto al pedido.
export async function enviarPedido(carrito, cupon, envio = null) {
  const solicitud = {
    lineas: carrito.map((item) => ({ productoId: item.id, cantidad: item.quantity })),
    cupon: cupon || null,
    envio: envio ? aEnvioApi(envio) : null,
  }
  const respuesta = await api.post('/pedidos', solicitud)
  return aPedidoFront(respuesta.data)
}

// GET /pedidos/mios — pedidos del usuario de la sesión (ADMIN y CLIENTE).
export async function listarMisPedidos() {
  const respuesta = await api.get('/pedidos/mios')
  return respuesta.data.map(aPedidoFront)
}

// GET /pedidos — lista de órdenes (ADMIN y VENDEDOR).
export async function listarPedidos() {
  const respuesta = await api.get('/pedidos')
  return respuesta.data.map(aPedidoFront)
}

// GET /pedidos/{id} — detalle de una orden (ADMIN y VENDEDOR).
export async function obtenerPedido(id) {
  const respuesta = await api.get(`/pedidos/${id}`)
  return aPedidoFront(respuesta.data)
}

// PATCH /pedidos/{id}/estado (solo ADMIN).
export async function cambiarEstadoPedido(id, estado) {
  const respuesta = await api.patch(`/pedidos/${id}/estado`, { estado })
  return aPedidoFront(respuesta.data)
}
