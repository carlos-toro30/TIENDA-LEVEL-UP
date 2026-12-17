import { Link, NavLink } from 'react-router-dom';
import { rutaDe } from '../rutas';
import { enlacesPorRol, etiquetaRol, muestraTienda } from '../utils/permisos';

const navigation = [
  { id: 'home', label: 'Inicio' },
  { id: 'catalog', label: 'Productos' },
  { id: 'about', label: 'Nosotros' },
  { id: 'blog', label: 'Blog' },
  { id: 'contact', label: 'Contacto' },
];

export function Navbar({ cartCount, user, onNavigate, onLogout }) {
  // Los enlaces restringidos solo existen para los roles que pueden usarlos:
  //   ADMIN/CLIENTE → Mis pedidos · ADMIN → Órdenes y Administración
  //   VENDEDOR → solo "Panel vendedor": la tienda (y el carrito) no aparecen en su vista.
  const tienda = muestraTienda(user);
  const items = [...(tienda ? navigation : []), ...enlacesPorRol(user)];

  return (
    <header className="site-header">
      <nav className="navbar navbar-expand-lg navbar-dark" aria-label="Navegación principal">
        <div className="container">
          <Link className="navbar-brand brand-mark" to={rutaDe(tienda ? 'home' : 'ventas')}>
            <span className="brand-icon" aria-hidden="true">👾</span> Level-Up Gamer
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#main-navigation"
            aria-controls="main-navigation"
            aria-expanded="false"
            aria-label="Abrir menú de navegación"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="main-navigation">
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
              {items.map((item) => (
                <li className="nav-item" key={item.id}>
                  {/* NavLink (React Router) marca el enlace activo y agrega aria-current="page". */}
                  <NavLink className="nav-link" to={rutaDe(item.id)} end={item.id === 'home'}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="d-flex flex-wrap align-items-center gap-2">
              {user ? (
                <span className="user-badge" title={`Sesión de ${user.email}`}>
                  <span aria-hidden="true">●</span> {user.name} <span className="user-role">· {etiquetaRol(user.role)}</span>
                </span>
              ) : null}
              {tienda ? (
                <button className="btn btn-outline-light btn-sm" type="button" onClick={() => onNavigate('cart')}>
                  🛒 Carrito <span className="badge text-bg-success">{cartCount}</span>
                </button>
              ) : null}
              {user ? (
                <button className="btn btn-link nav-action" type="button" onClick={onLogout}>
                  Cerrar sesión
                </button>
              ) : (
                <button className="btn btn-success btn-sm" type="button" onClick={() => onNavigate('login')}>
                  Iniciar sesión
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
