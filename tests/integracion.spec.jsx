import { mensajeDeError } from '../src/servicios/errores';
import { aBoletaFront, aPedidoFront, aProductoApi, aProductoFront, aSesion, aUsuarioApi } from '../src/servicios/mapeadores';
import { borrarSesion, guardarSesion, leerSesion, tokenVigente, vencimientoDeToken } from '../src/servicios/sesion';
import { ACCIONES, enlacesPorRol, esAdmin, etiquetaRol, motivoDeNegacion, muestraTienda, puede, tienePermiso, vistaDeInicio } from '../src/utils/permisos';
import { esEstadoFinal, infoEstado } from '../src/utils/pedidos';

// Construye un JWT de mentira (solo para probar la lectura del vencimiento).
function tokenDePrueba(expSegundos) {
  const codificar = (objeto) => btoa(JSON.stringify(objeto)).replace(/=/g, '');
  return `${codificar({ alg: 'HS256' })}.${codificar({ exp: expSegundos })}.firma`;
}

describe('Mapeadores API ↔ frontend', () => {
  it('traduce un producto de la API a los campos de React', () => {
    const producto = aProductoFront({ id: 3, nombre: 'Switch 2', categoria: 'Consolas', precio: 450990, stock: 12, descripcion: 'Híbrida', imagen: 'http://x/y.png' });
    expect(producto).toEqual({ id: 3, name: 'Switch 2', category: 'Consolas', price: 450990, stock: 12, description: 'Híbrida', image: 'http://x/y.png' });
  });

  it('traduce un producto de React al cuerpo que espera la API', () => {
    const cuerpo = aProductoApi({ name: 'Mando', category: 'Accesorios', price: '59990', stock: '30', description: 'Inalámbrico', image: '' });
    expect(cuerpo).toEqual({ nombre: 'Mando', categoria: 'Accesorios', precio: 59990, stock: 30, descripcion: 'Inalámbrico', imagen: null });
  });

  it('al editar un usuario, una contraseña vacía se envía como null', () => {
    expect(aUsuarioApi({ name: 'Ana', email: 'ana@x.cl', password: '', role: 'CLIENTE' }).password).toBeNull();
  });

  it('traduce un pedido de la API con su cliente y sus líneas', () => {
    const pedido = aPedidoFront({
      id: 7, fecha: '2026-12-15T20:00:00', estado: 'PENDIENTE', clienteNombre: 'Ana', clienteEmail: 'ana@x.cl',
      unidades: 2, subtotal: 100, descuento: 10, total: 90,
      detalles: [{ productoId: 3, nombre: 'Mando', precioUnitario: 50, cantidad: 2, subtotal: 100 }],
    });
    expect(pedido.status).toBe('PENDIENTE');
    expect(pedido.customerEmail).toBe('ana@x.cl');
    expect(pedido.items).toEqual([{ productId: 3, name: 'Mando', unitPrice: 50, quantity: 2, subtotal: 100 }]);
  });

  it('traduce una boleta de la API con su detalle y el desglose de IVA', () => {
    const boleta = aBoletaFront({
      numero: 15, fechaEmision: '2026-12-15T20:00:00', pedidoId: 7, clienteNombre: 'Ana', clienteEmail: 'ana@x.cl',
      subtotal: 164990, descuento: 0, neto: 138647, iva: 26343, total: 164990, anulada: false,
      detalles: [{ linea: 1, codigoProducto: 5, descripcion: 'Silla Gamer', cantidad: 1, precioUnitario: 164990, totalLinea: 164990 }],
    });
    expect(boleta.number).toBe(15);
    expect(boleta.net + boleta.tax).toBe(boleta.total);
    expect(boleta.voided).toBeFalse();
    expect(boleta.lines[0]).toEqual({ line: 1, code: 5, description: 'Silla Gamer', quantity: 1, unitPrice: 164990, total: 164990 });
  });

  it('convierte la respuesta de login en una sesión', () => {
    const sesion = aSesion({ accessToken: 'a', refreshToken: 'r', usuario: { id: 1, nombre: 'Admin', email: 'admin@levelup.cl', rol: 'ADMIN' } });
    expect(sesion.usuario).toEqual({ id: 1, name: 'Admin', email: 'admin@levelup.cl', role: 'ADMIN' });
    expect(sesion.refreshToken).toBe('r');
  });
});

describe('Mensajes de error de axios', () => {
  it('usa el mensaje que manda la API', () => {
    expect(mensajeDeError({ response: { status: 409, data: { mensaje: 'No hay stock suficiente' } } })).toBe('No hay stock suficiente');
  });

  it('agrega el detalle por campo cuando la validación falla', () => {
    const error = { response: { status: 400, data: { mensaje: 'Revisa los datos marcados', campos: { precio: 'El precio debe ser mayor que cero' } } } };
    expect(mensajeDeError(error)).toBe('Revisa los datos marcados: El precio debe ser mayor que cero');
  });

  it('avisa que no hay conexión si el servidor no respondió', () => {
    expect(mensajeDeError({ request: {} })).toContain('No hay conexión');
  });
});

describe('Sesión persistente', () => {
  beforeEach(() => borrarSesion());
  afterEach(() => borrarSesion());

  it('recupera la sesión guardada (como tras recargar la página)', () => {
    const sesion = { accessToken: 'a', refreshToken: 'r', usuario: { name: 'Ana', email: 'ana@x.cl', role: 'CLIENTE' } };
    guardarSesion(sesion);
    expect(leerSesion()).toEqual(sesion);
  });

  it('devuelve null si no hay sesión o está incompleta', () => {
    expect(leerSesion()).toBeNull();
    localStorage.setItem('levelup-sesion', JSON.stringify({ accessToken: 'a' }));
    expect(leerSesion()).toBeNull();
  });

  it('nunca guarda una contraseña en la sesión', () => {
    guardarSesion(aSesion({ accessToken: 'a', refreshToken: 'r', usuario: { id: 1, nombre: 'Ana', email: 'ana@x.cl', rol: 'CLIENTE' } }));
    expect(localStorage.getItem('levelup-sesion')).not.toContain('password');
  });

  it('lee el vencimiento del token y distingue vigente de vencido', () => {
    const futuro = Math.floor(Date.now() / 1000) + 600;
    const pasado = Math.floor(Date.now() / 1000) - 600;
    expect(vencimientoDeToken(tokenDePrueba(futuro))).toBe(futuro * 1000);
    expect(tokenVigente(tokenDePrueba(futuro))).toBeTrue();
    expect(tokenVigente(tokenDePrueba(pasado))).toBeFalse();
    expect(tokenVigente('basura')).toBeFalse();
  });
});

describe('Restricciones de acceso por rol', () => {
  const admin = { name: 'Admin', role: 'ADMIN' };
  const cliente = { name: 'Ana', role: 'CLIENTE' };

  it('solo el administrador puede abrir el panel admin', () => {
    expect(tienePermiso(admin, 'admin')).toBeTrue();
    expect(tienePermiso(cliente, 'admin')).toBeFalse();
    expect(tienePermiso(null, 'admin')).toBeFalse();
  });

  it('las vistas públicas están abiertas para todos', () => {
    expect(tienePermiso(null, 'catalog')).toBeTrue();
    expect(tienePermiso(cliente, 'cart')).toBeTrue();
  });

  it('identifica al administrador y explica el rechazo según el caso', () => {
    expect(esAdmin(admin)).toBeTrue();
    expect(esAdmin(cliente)).toBeFalse();
    expect(motivoDeNegacion(null)).toContain('Inicia sesión');
    expect(motivoDeNegacion(cliente)).toContain('No tienes permisos');
  });
});

describe('Rol vendedor y pedidos', () => {
  const admin = { name: 'Admin', role: 'ADMIN' };
  const vendedor = { name: 'Vale', role: 'VENDEDOR' };
  const cliente = { name: 'Ana', role: 'CLIENTE' };

  it('el panel de productos y órdenes es para ADMIN y VENDEDOR, no para CLIENTE', () => {
    expect(tienePermiso(admin, 'ventas')).toBeTrue();
    expect(tienePermiso(vendedor, 'ventas')).toBeTrue();
    expect(tienePermiso(cliente, 'ventas')).toBeFalse();
    expect(tienePermiso(null, 'ventas')).toBeFalse();
  });

  it('al vendedor no le aparece nada más: ni la tienda, ni el carrito, ni mis pedidos, ni administración', () => {
    ['home', 'catalog', 'cart', 'contact', 'about', 'blog', 'pedidos', 'admin'].forEach((vista) => {
      expect(tienePermiso(vendedor, vista)).withContext(vista).toBeFalse();
    });
    expect(tienePermiso(vendedor, 'boleta')).toBeTrue();
    expect(muestraTienda(vendedor)).toBeFalse();
    expect(muestraTienda(cliente)).toBeTrue();
    expect(muestraTienda(null)).toBeTrue();
  });

  it('el cliente solo accede a la tienda (y a sus pedidos y boletas)', () => {
    ['home', 'catalog', 'cart', 'pedidos', 'boleta'].forEach((vista) => expect(tienePermiso(cliente, vista)).withContext(vista).toBeTrue());
    expect(tienePermiso(cliente, 'admin')).toBeFalse();
    expect(tienePermiso(null, 'pedidos')).toBeFalse();
    expect(tienePermiso(null, 'boleta')).toBeFalse();
  });

  it('el administrador tiene acceso total', () => {
    ['home', 'catalog', 'cart', 'pedidos', 'ventas', 'admin', 'boleta'].forEach((vista) => expect(tienePermiso(admin, vista)).withContext(vista).toBeTrue());
    Object.keys(ACCIONES).forEach((accion) => expect(puede(admin, accion)).withContext(accion).toBeTrue());
  });

  it('el vendedor solo puede ver; modificar o comprar es del administrador o del cliente', () => {
    expect(puede(vendedor, 'productos:ver')).toBeTrue();
    expect(puede(vendedor, 'pedidos:ver-todos')).toBeTrue();
    ['productos:crear', 'productos:editar', 'productos:eliminar', 'productos:stock', 'pedidos:cambiar-estado', 'usuarios:administrar', 'tienda:comprar']
      .forEach((accion) => expect(puede(vendedor, accion)).withContext(accion).toBeFalse());
    expect(puede(cliente, 'tienda:comprar')).toBeTrue();
    expect(puede(cliente, 'productos:stock')).toBeFalse();
    expect(puede(null, 'productos:ver')).toBeFalse();
  });

  it('cada rol ve en el menú solo sus enlaces y llega a su pantalla de inicio', () => {
    expect(enlacesPorRol(null)).toEqual([]);
    expect(enlacesPorRol(cliente).map((e) => e.id)).toEqual(['pedidos']);
    expect(enlacesPorRol(vendedor).map((e) => e.id)).toEqual(['ventas']);
    expect(enlacesPorRol(admin).map((e) => e.id)).toEqual(['pedidos', 'ventas', 'admin']);
    expect(vistaDeInicio(admin)).toBe('admin');
    expect(vistaDeInicio(vendedor)).toBe('ventas');
    expect(vistaDeInicio(cliente)).toBe('home');
    expect(etiquetaRol('VENDEDOR')).toBe('Vendedor');
  });

  it('reconoce los estados finales de un pedido', () => {
    expect(esEstadoFinal('ENTREGADO')).toBeTrue();
    expect(esEstadoFinal('CANCELADO')).toBeTrue();
    expect(esEstadoFinal('ENVIADO')).toBeFalse();
    expect(infoEstado('ENVIADO').label).toBe('Enviado');
  });
});
