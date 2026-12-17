import { comunas, regiones } from '../data/zonas';
import { formatPrice, getSubtotal, getTotal } from '../utils/cart';
import { useFormulario } from '../utils/useFormulario';
import { ENVIO_VACIO, normalizarTelefono, validarEnvio } from '../utils/validaciones';
import { Campo } from './Campo';

// Datos iniciales del formulario: lo que el cliente ya escribió (si vuelve a
// intentar el pago) o, la primera vez, su nombre y correo de la sesión.
export function datosInicialesEnvio(user, anterior) {
  if (anterior) return anterior;
  const [name = '', ...resto] = String(user?.name ?? '').trim().split(/\s+/);
  return { ...ENVIO_VACIO, name, lastName: resto.join(' '), email: user?.email ?? '' };
}

// Convierte los valores del formulario en los datos de despacho que se envían
// a la API (región y comuna por nombre, teléfono sin espacios).
export function aDatosEnvio(valores) {
  const region = regiones.find((r) => String(r.id) === String(valores.region));
  const comuna = comunas.find((c) => String(c.id) === String(valores.comuna));
  return {
    fullName: `${valores.name.trim()} ${valores.lastName.trim()}`.trim(),
    email: valores.email.trim().toLowerCase(),
    phone: normalizarTelefono(valores.phone),
    region: region?.nombre ?? '',
    comuna: comuna?.nombre ?? '',
    address: valores.address.trim(),
    notes: valores.notes.trim(),
  };
}

// Paso 2 de la compra: datos del cliente para el despacho + resumen del pedido.
// Al pagar se llama a onPay con los valores del formulario y los datos de envío.
export function Checkout({ user, items, discountRate, processing = false, initialValues, onPay, onNavigate }) {
  const formulario = useFormulario(initialValues ?? datosInicialesEnvio(user), validarEnvio);
  const { valores, errores, cambiar, salir, enviar, setValores } = formulario;
  const comunasDeLaRegion = comunas.filter((c) => String(c.id_region) === String(valores.region));
  const subtotal = getSubtotal(items);
  const total = getTotal(items, discountRate);

  const cambiarRegion = (evento) => {
    cambiar(evento);
    setValores((actual) => ({ ...actual, comuna: '' }));
  };

  if (!items.length) {
    return (
      <div className="empty-state text-center">
        <p>Tu carrito está vacío.</p>
        <button className="btn btn-success" type="button" onClick={() => onNavigate('catalog')}>Ir al catálogo</button>
      </div>
    );
  }

  return (
    <section aria-labelledby="checkout-title">
      <ol className="checkout-steps" aria-label="Pasos de la compra">
        <li className="done">Carrito</li>
        <li className="current" aria-current="step">Datos y pago</li>
        <li>Confirmación</li>
      </ol>
      <h2 id="checkout-title">Datos del cliente</h2>
      <p className="text-secondary">Revisa tus datos de despacho antes de pagar. Los campos con <span className="text-danger">*</span> son obligatorios.</p>

      <form className="row g-4 mt-1" noValidate onSubmit={enviar((v) => onPay(v, aDatosEnvio(v)))}>
        <div className="col-12 col-lg-7">
          <div className="form-card checkout-card">
            <h3 className="h5 mb-3">Contacto</h3>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Campo id="checkout-name" name="name" label="Nombre" valor={valores.name} error={errores.name} requerido
                  autoComplete="given-name" maxLength={50} alCambiar={cambiar} alSalir={salir} />
              </div>
              <div className="col-12 col-md-6">
                <Campo id="checkout-lastname" name="lastName" label="Apellidos" valor={valores.lastName} error={errores.lastName} requerido
                  autoComplete="family-name" maxLength={100} alCambiar={cambiar} alSalir={salir} />
              </div>
            </div>
            <Campo id="checkout-email" name="email" tipo="email" label="Correo electrónico" valor={valores.email} error={errores.email} requerido
              ayuda="Te enviaremos el comprobante a este correo." autoComplete="email" maxLength={100} alCambiar={cambiar} alSalir={salir} />
            <Campo id="checkout-phone" name="phone" tipo="tel" label="Teléfono celular" valor={valores.phone} error={errores.phone} requerido
              ayuda="Ej: +56 9 1234 5678" autoComplete="tel" inputMode="tel" maxLength={16} alCambiar={cambiar} alSalir={salir} />

            <h3 className="h5 mt-4 mb-3">Dirección de despacho</h3>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Campo id="checkout-region" name="region" tipo="select" label="Región" valor={valores.region} error={errores.region} requerido
                  autoComplete="address-level1"
                  opciones={[{ valor: '', texto: '-- Seleccione la región --' }, ...regiones.map((r) => ({ valor: String(r.id), texto: r.nombre }))]}
                  alCambiar={cambiarRegion} alSalir={salir} />
              </div>
              <div className="col-12 col-md-6">
                <Campo id="checkout-comuna" name="comuna" tipo="select" label="Comuna" valor={valores.comuna} error={errores.comuna} requerido
                  autoComplete="address-level2" disabled={!valores.region}
                  opciones={[{ valor: '', texto: '-- Seleccione la comuna --' }, ...comunasDeLaRegion.map((c) => ({ valor: String(c.id), texto: c.nombre }))]}
                  alCambiar={cambiar} alSalir={salir} />
              </div>
            </div>
            <Campo id="checkout-address" name="address" label="Calle y número" valor={valores.address} error={errores.address} requerido
              ayuda="Ej: Av. Providencia 1234, depto 56" autoComplete="street-address" maxLength={300} alCambiar={cambiar} alSalir={salir} />
            <Campo id="checkout-notes" name="notes" tipo="textarea" label="Indicaciones para la entrega (opcional)" valor={valores.notes} error={errores.notes}
              ayuda="Ej: dejar en conserjería. Máximo 200 caracteres." maxLength={200} alCambiar={cambiar} alSalir={salir} />
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <aside className="cart-summary" aria-labelledby="checkout-summary-title">
            <h3 className="h5" id="checkout-summary-title">Resumen del pedido</h3>
            <ul className="list-unstyled checkout-items">
              {items.map((item) => (
                <li key={item.id} className="summary-line">
                  <span>{item.quantity} × {item.name}</span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </li>
              ))}
            </ul>
            <hr />
            <div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <div className="summary-line"><span>Descuento</span><strong>{discountRate ? `−${formatPrice(subtotal - total)}` : '—'}</strong></div>
            <div className="summary-line"><span>Despacho</span><strong>Gratis</strong></div>
            <hr />
            <div className="summary-line summary-total"><span>Total a pagar</span><strong className="checkout-total">{formatPrice(total)}</strong></div>
            <p className="small text-secondary mt-3 mb-0">El total final lo calcula el servidor con los precios y el stock vigentes.</p>
            <button className="btn btn-success w-100 mt-4 checkout-pay" type="submit" disabled={processing}>
              {processing ? 'Procesando pago…' : `Pagar ${formatPrice(total)}`}
            </button>
            <button className="btn btn-outline-light w-100 mt-2" type="button" onClick={() => onNavigate('cart')} disabled={processing}>
              Volver al carrito
            </button>
          </aside>
        </div>
      </form>
    </section>
  );
}
