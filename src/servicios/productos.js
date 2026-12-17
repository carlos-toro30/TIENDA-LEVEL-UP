import api from './api.js'
import { aProductoApi, aProductoFront } from './mapeadores.js'

// Capa de servicios: el único archivo que sabe que los productos viven en
// /productos. Los componentes llaman a estas funciones y no escriben URLs.
// Cada función recibe y devuelve productos con los campos del frontend
// (name, price, image…); la traducción a nombre/precio/imagen ocurre aquí.

// GET /productos  ·  GET /productos?categoria=Consolas
export async function listarProductos(categoria) {
  const respuesta = await api.get('/productos', {
    params: { categoria: categoria || undefined },
  })
  return respuesta.data.map(aProductoFront)
}

// GET /productos/3
export async function obtenerProducto(id) {
  const respuesta = await api.get(`/productos/${id}`)
  return aProductoFront(respuesta.data)
}

// POST /productos (ADMIN) → 201
export async function crearProducto(producto) {
  const respuesta = await api.post('/productos', aProductoApi(producto))
  return aProductoFront(respuesta.data)
}

// PUT /productos/3 (ADMIN)
export async function actualizarProducto(id, producto) {
  const respuesta = await api.put(`/productos/${id}`, aProductoApi(producto))
  return aProductoFront(respuesta.data)
}

// PATCH /productos/3/stock (solo ADMIN) → solo cambia el stock
export async function actualizarStock(id, stock) {
  const respuesta = await api.patch(`/productos/${id}/stock`, { stock: Number(stock) })
  return aProductoFront(respuesta.data)
}

// DELETE /productos/3 (ADMIN) → 204, sin cuerpo
export async function eliminarProducto(id) {
  await api.delete(`/productos/${id}`)
}
