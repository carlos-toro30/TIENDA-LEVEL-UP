import { Campo } from './Campo';
import { CamposPerfil } from './CamposPerfil';
import { PERFIL_VACIO, validarConfirmacion, validarPassword, validarPerfil } from '../utils/validaciones';
import { useFormulario } from '../utils/useFormulario';

const inicial = { ...PERFIL_VACIO, phone: '', password: '', confirmPassword: '' };
const validar = (v) => ({
  ...validarPerfil(v),
  phone: v.phone && !/^\+?\d{8,12}$/.test(v.phone) ? 'El teléfono debe tener entre 8 y 12 dígitos.' : '',
  password: validarPassword(v.password),
  confirmPassword: validarConfirmacion(v.password, v.confirmPassword),
});

export function RegisterForm({ onSubmit, onNavigate }) {
  const formulario = useFormulario(inicial, validar);
  const { valores, errores, cambiar, salir, enviar } = formulario;

  return (
    <section className="form-section narrow-section" aria-labelledby="register-title">
      <div className="form-card">
        <p className="eyebrow">Únete a la comunidad</p>
        <h2 id="register-title">Crear cuenta</h2>
        <form onSubmit={enviar(onSubmit)} noValidate>
          <CamposPerfil prefijo="register" formulario={formulario} />
          <Campo id="register-phone" name="phone" tipo="tel" label="Teléfono (opcional)" valor={valores.phone} error={errores.phone}
            autoComplete="tel" maxLength={12} alCambiar={cambiar} alSalir={salir} />
          <Campo id="register-password" name="password" tipo="password" label="Contraseña" valor={valores.password} error={errores.password}
            ayuda="Entre 4 y 10 caracteres." autoComplete="new-password" maxLength={10} requerido alCambiar={cambiar} alSalir={salir} />
          <Campo id="register-confirm-password" name="confirmPassword" tipo="password" label="Confirmar contraseña" valor={valores.confirmPassword}
            error={errores.confirmPassword} autoComplete="new-password" maxLength={10} requerido alCambiar={cambiar} alSalir={salir} />
          <button className="btn btn-success w-100" type="submit">Registrarse</button>
        </form>
        <p className="form-footer-text">
          ¿Ya tienes cuenta? <button type="button" className="text-button" onClick={() => onNavigate('login')}>Inicia sesión</button>
        </p>
      </div>
    </section>
  );
}
