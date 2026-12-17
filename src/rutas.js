import { matchPath } from 'react-router-dom';

// Rutas de la aplicación (React Router). Cada vista tiene su URL real, así
// funcionan los botones atrás/adelante, los enlaces directos y la recarga.
// El orden importa: las rutas más específicas van antes.
export const RUTAS = {
  home: '/',
  producto: '/productos/:id',
  catalog: '/productos',
  cart: '/carrito',
  checkout: '/checkout',
  'compra-exitosa': '/compra/exitosa/:id',
  'compra-fallida': '/compra/fallida',
  login: '/login',
  register: '/registro',
  contact: '/contacto',
  about: '/nosotros',
  blogdetalle: '/blog/:id',
  blog: '/blog',
  pedidos: '/mis-pedidos',
  ventas: '/ventas',
  admin: '/admin',
  boleta: '/boleta/:id',
};

// Vista + id → URL.  rutaDe('boleta', 15) → '/boleta/15'
export function rutaDe(vista, id) {
  const patron = RUTAS[vista] ?? RUTAS.home;
  return id === undefined || id === null ? patron.replace('/:id', '') : patron.replace(':id', String(id));
}

// URL → vista + id.  vistaDeRuta('/boleta/15') → { view: 'boleta', id: 15 }
// Una URL que no existe devuelve la vista 'notfound' (página 404).
export function vistaDeRuta(pathname) {
  for (const [view, path] of Object.entries(RUTAS)) {
    const coincidencia = matchPath({ path, end: true }, pathname);
    if (coincidencia) {
      const id = coincidencia.params.id;
      if (id !== undefined && !/^\d+$/.test(id)) return { view: 'notfound', id: null };
      return { view, id: id === undefined ? null : Number(id) };
    }
  }
  return { view: 'notfound', id: null };
}
