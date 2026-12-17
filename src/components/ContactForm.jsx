import { useState } from 'react';
import { Campo } from './Campo';
import { validarCorreo, validarComentario, validarNombre } from '../utils/validaciones';
import { useFormulario } from '../utils/useFormulario';

const inicial = { name: '', email: '', message: '' };
// Nombre: obligatorio, máx. 100. Correo: opcional, máx. 100 y dominios permitidos.
// Comentario: obligatorio, máx. 500.
const validar = (v) => ({
  name: validarNombre(v.name, 100, 'El nombre'),
  email: validarCorreo(v.email, { requerido: false }),
  message: validarComentario(v.message),
});

export function ContactForm({ onSubmit }) {
  const [status, setStatus] = useState('');
  const { valores, errores, cambiar, salir, enviar, reiniciar } = useFormulario(inicial, validar);

  const alEnviar = (datos) => {
    onSubmit(datos);
    setStatus('Mensaje enviado. Te responderemos pronto.');
    reiniciar();
  };

  return (
    <section className="form-section narrow-section" aria-labelledby="contact-title">
      <div className="form-card">
        <p className="eyebrow">Estamos para ayudarte</p>
        <h2 id="contact-title">Contacto</h2>
        <form onSubmit={enviar(alEnviar)} noValidate>
          <Campo id="contact-name" name="name" label="Nombre completo" valor={valores.name} error={errores.name}
            autoComplete="name" maxLength={100} requerido alCambiar={cambiar} alSalir={salir} />
          <Campo id="contact-email" name="email" tipo="email" label="Correo electrónico (opcional)" valor={valores.email} error={errores.email}
            autoComplete="email" maxLength={100} alCambiar={cambiar} alSalir={salir} />
          <Campo id="contact-message" name="message" tipo="textarea" label="Comentario" valor={valores.message} error={errores.message}
            ayuda={`${valores.message.length}/500 caracteres`} maxLength={500} requerido alCambiar={cambiar} alSalir={salir} />
          <button className="btn btn-success w-100" type="submit">Enviar mensaje</button>
          {status ? <p className="success-message" role="status">{status}</p> : null}
        </form>
      </div>
    </section>
  );
}
