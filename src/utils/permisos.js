// Restricciones de acceso del frontend.
//
// Roles del caso:
//   · Administrador: acceso total al sistema.
//   · Vendedor: puede visualizar la lista de productos y su detalle, y la lista
//     de órdenes y su detalle. Todos los demás accesos NO aparecen en su vista.
//   · Cliente: solo accede a la tienda (comprar, sus pedidos y sus boletas).
//
// Tres roles: ADMIN, VENDEDOR y CLIENTE. Cada vista restringida y cada acción
// declara qué roles la pueden usar. Estas reglas deciden qué se MUESTRA
// (menús, pantallas, botones); la seguridad real la aplica la API, que responde
// 401/403 aunque alguien manipule el frontend.
export const ROLES = { ADMIN: 'ADMIN', VENDEDOR: 'VENDEDOR', CLIENTE: 'CLIENTE' };

const TODOS_CON_SESION = [ROLES.ADMIN, ROLES.VENDEDOR, ROLES.CLIENTE];

// Vistas (pantallas) restringidas → roles que pueden abrirlas.
export const VISTAS_RESTRINGIDAS = {
  admin: [ROLES.ADMIN],                     // panel de administración (productos y usuarios)
  ventas: [ROLES.ADMIN, ROLES.VENDEDOR],    // panel de productos y órdenes (el vendedor, solo lectura)
  pedidos: [ROLES.ADMIN, ROLES.CLIENTE],    // "Mis pedidos": parte de la tienda
  checkout: [ROLES.ADMIN, ROLES.CLIENTE],   // datos de despacho y pago
  'compra-exitosa': [ROLES.ADMIN, ROLES.CLIENTE],
  'compra-fallida': [ROLES.ADMIN, ROLES.CLIENTE],
  boleta: TODOS_CON_SESION,                 // ver una boleta (la API además exige ser su dueño, ADMIN o VENDEDOR)
};

// El vendedor NO ve la tienda ni nada más: solo su panel y la boleta de una orden.
const VISTAS_DEL_VENDEDOR = ['ventas', 'boleta'];

// Acciones (botones) → roles que pueden ejecutarlas. Coinciden con las reglas de la API.
export const ACCIONES = {
  'productos:crear': [ROLES.ADMIN],
  'productos:editar': [ROLES.ADMIN],
  'productos:eliminar': [ROLES.ADMIN],
  'productos:stock': [ROLES.ADMIN],
  'productos:ver': [ROLES.ADMIN, ROLES.VENDEDOR],
  'pedidos:ver-todos': [ROLES.ADMIN, ROLES.VENDEDOR],
  'pedidos:cambiar-estado': [ROLES.ADMIN],
  'tienda:comprar': [ROLES.ADMIN, ROLES.CLIENTE],
  'usuarios:administrar': [ROLES.ADMIN],
};

const ETIQUETAS = { ADMIN: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };

export function etiquetaRol(role) {
  return ETIQUETAS[role] ?? role;
}

export function esAdmin(user) {
  return user?.role === ROLES.ADMIN;
}

export function esVendedor(user) {
  return user?.role === ROLES.VENDEDOR;
}

export function esVistaRestringida(vista) {
  return Boolean(VISTAS_RESTRINGIDAS[vista]);
}

export function tienePermiso(user, vista) {
  if (esVendedor(user)) return VISTAS_DEL_VENDEDOR.includes(vista);
  const rolesPermitidos = VISTAS_RESTRINGIDAS[vista];
  if (!rolesPermitidos) return true;
  return Boolean(user) && rolesPermitidos.includes(user.role);
}

export function puede(user, accion) {
  const rolesPermitidos = ACCIONES[accion];
  return Boolean(user && rolesPermitidos?.includes(user.role));
}

// Pantalla a la que se lleva a cada rol después de iniciar sesión.
export function vistaDeInicio(user) {
  if (user?.role === ROLES.ADMIN) return 'admin';
  if (user?.role === ROLES.VENDEDOR) return 'ventas';
  return 'home';
}

// Enlaces extra del menú según el rol. El vendedor solo tiene su panel.
export function enlacesPorRol(user) {
  if (!user) return [];
  if (esVendedor(user)) return [{ id: 'ventas', label: 'Panel vendedor' }];
  const enlaces = [];
  if (tienePermiso(user, 'pedidos')) enlaces.push({ id: 'pedidos', label: 'Mis pedidos' });
  if (tienePermiso(user, 'ventas')) enlaces.push({ id: 'ventas', label: 'Órdenes' });
  if (tienePermiso(user, 'admin')) enlaces.push({ id: 'admin', label: 'Administración' });
  return enlaces;
}

// ¿El menú muestra la tienda (Inicio, Productos, Carrito…)? Al vendedor no.
export function muestraTienda(user) {
  return !esVendedor(user);
}

export function motivoDeNegacion(user) {
  return user
    ? 'No tienes permisos para acceder a esta sección.'
    : 'Inicia sesión para acceder a esta sección.';
}
