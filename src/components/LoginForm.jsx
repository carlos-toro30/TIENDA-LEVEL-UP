import { Campo } from './Campo';
import { validarCorreo, validarPassword } from '../utils/validaciones';
import { useFormulario } from '../utils/useFormulario';

const inicial = { email: '', password: '' };
const validar = (v) => ({ email: validarCorreo(v.email), password: validarPassword(v.password) });

export function LoginForm({ onSubmit, onNavigate }) {
  const { valores, errores, cambiar, salir, enviar } = useFormulario(inicial, validar);

  return (
    <section className="form-section narrow-section" aria-labelledby="login-title">
      <div className="form-card">
        <p className="eyebrow">Acceso seguro</p>
        <h2 id="login-title">Iniciar sesión</h2>
        <p className="text-secondary">Ingresa para revisar tu carrito y tus pedidos.</p>
        <form onSubmit={enviar(onSubmit)} noValidate>
          <Campo id="login-email" name="email" tipo="email" label="Correo electrónico" valor={valores.email} error={errores.email}
            autoComplete="email" maxLength={100} requerido alCambiar={cambiar} alSalir={salir} />
          <Campo id="login-password" name="password" tipo="password" label="Contraseña" valor={valores.password} error={errores.password}
            ayuda="Entre 4 y 10 caracteres." autoComplete="current-password" maxLength={10} requerido alCambiar={cambiar} alSalir={salir} />
          <button className="btn btn-success w-100" type="submit">Entrar</button>
        </form>
        <p className="form-footer-text">
          ¿No tienes cuenta? <button type="button" className="text-button" onClick={() => onNavigate('register')}>Regístrate aquí</button>
        </p>
      </div>
    </section>
  );
}
