import { Navigate } from 'react-router-dom';
import { rutaDe } from '../rutas';
import { esVendedor, esVistaRestringida, motivoDeNegacion, tienePermiso, vistaDeInicio } from '../utils/permisos';
import { LoginForm } from './LoginForm';

// Envuelve cada <Route>: decide si se muestra la página según el rol.
//   · validando la sesión guardada      → "Verificando sesión…"
//   · vista restringida sin sesión       → aviso + formulario de login (al
//                                           iniciar sesión se queda en esta URL)
//   · vendedor fuera de su panel         → <Navigate> a su panel
//   · con sesión pero sin el rol         → "Acceso restringido"
// Es solo la parte visual: la API igual responde 401/403.
export function RutaProtegida({ vista, user, verificando, onLogin, onNavigate, children }) {
  const restringida = esVistaRestringida(vista);

  if (restringida && verificando) {
    return <section className="container page-section"><div className="empty-state text-center" role="status">Verificando sesión…</div></section>;
  }

  if (tienePermiso(user, vista)) return children;

  if (!user) {
    return (
      <section className="container page-section">
        <div className="alert alert-warning">{motivoDeNegacion(user)}</div>
        <LoginForm onSubmit={onLogin} onNavigate={onNavigate} />
      </section>
    );
  }

  if (esVendedor(user) && !restringida) return <Navigate to={rutaDe(vistaDeInicio(user))} replace />;

  return (
    <section className="container page-section">
      <div className="empty-state text-center" role="alert">
        <h2 className="h4">Acceso restringido</h2>
        <p>{motivoDeNegacion(user)}</p>
        <button className="btn btn-success" type="button" onClick={() => onNavigate(vistaDeInicio(user))}>Volver al inicio</button>
      </div>
    </section>
  );
}
