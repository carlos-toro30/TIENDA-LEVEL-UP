// El backend habla en español (nombre, precio, rol...) y los componentes de
// React en inglés (name, price, role...). Estas funciones traducen en la
// frontera, para que los componentes no cambien.

export function aProductoFront(p) {
  return {
    id: p.id,
    name: p.nombre,
    category: p.categoria,
    price: p.precio,
    stock: p.stock,
    description: p.descripcion ?? '',
    image: p.imagen ?? '',
  }
}

export function aProductoApi(p) {
  return {
    nombre: p.name,
    categoria: p.category,
    precio: Number(p.price),
    stock: Number(p.stock),
    descripcion: p.description,
    imagen: p.image || null,
  }
}

export function aUsuarioFront(u) {
  return { id: u.id, name: u.nombre, email: u.email, role: u.rol }
}

export function aUsuarioApi(u) {
  return {
    nombre: u.name,
    email: u.email,
    // Al editar, una contraseña vacía significa "conservar la actual".
    password: u.password ? u.password : null,
    rol: u.role,
  }
}

// Respuesta de login/registro/refresh → lo que se guarda en la sesión.
export function aSesion(respuesta) {
  return {
    accessToken: respuesta.accessToken,
    refreshToken: respuesta.refreshToken,
    usuario: aUsuarioFront(respuesta.usuario),
  }
}

// Pedido de la API (PedidoDto) → objeto que usan los componentes.
export function aPedidoFront(p) {
  return {
    id: p.id,
    date: p.fecha,
    status: p.estado,
    customerName: p.clienteNombre,
    customerEmail: p.clienteEmail,
    units: p.unidades,
    subtotal: p.subtotal,
    discount: p.descuento,
    total: p.total,
    receiptNumber: p.boletaNumero ?? null,
    shipping: p.envio ? aEnvioFront(p.envio) : null,
    items: (p.detalles ?? []).map((d) => ({
      productId: d.productoId,
      name: d.nombre,
      unitPrice: d.precioUnitario,
      quantity: d.cantidad,
      subtotal: d.subtotal,
    })),
  }
}

// Boleta de la API (BoletaDto) → objeto que usa la vista de la boleta.
export function aBoletaFront(b) {
  return {
    number: b.numero,
    issuedAt: b.fechaEmision,
    orderId: b.pedidoId,
    customerName: b.clienteNombre,
    customerEmail: b.clienteEmail,
    subtotal: b.subtotal,
    discount: b.descuento,
    net: b.neto,
    tax: b.iva,
    total: b.total,
    voided: Boolean(b.anulada),
    lines: (b.detalles ?? []).map((d) => ({
      line: d.linea,
      code: d.codigoProducto,
      description: d.descripcion,
      quantity: d.cantidad,
      unitPrice: d.precioUnitario,
      total: d.totalLinea,
    })),
  }
}

// Datos de despacho: frontend → API y API → frontend.
export function aEnvioApi(e) {
  return {
    nombreCompleto: e.fullName,
    correo: e.email,
    telefono: e.phone,
    region: e.region,
    comuna: e.comuna,
    direccion: e.address,
    indicaciones: e.notes || null,
  }
}

export function aEnvioFront(e) {
  return {
    fullName: e.nombreCompleto,
    email: e.correo,
    phone: e.telefono,
    region: e.region,
    comuna: e.comuna,
    address: e.direccion,
    notes: e.indicaciones ?? '',
  }
}
