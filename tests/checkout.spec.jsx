import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Checkout, aDatosEnvio, datosInicialesEnvio } from '../src/components/Checkout';
import { PurchaseFailure, PurchaseSuccess } from '../src/components/PurchaseResult';
import { RutaProtegida } from '../src/components/RutaProtegida';
import { rutaDe, vistaDeRuta } from '../src/rutas';
import { aEnvioApi, aPedidoFront } from '../src/servicios/mapeadores';
import { tienePermiso } from '../src/utils/permisos';
import { validarEnvio, validarTelefono } from '../src/utils/validaciones';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const cliente = { name: 'Ana María Pérez', email: 'ana@gmail.com', role: 'CLIENTE' };
const items = [{ id: 4, name: 'Mouse Logitech G502', price: 84990, quantity: 2 }];
const noop = () => {};

let host;
let root;
const render = (element) => act(() => root.render(element));

function escribir(selector, value) {
  const input = host.querySelector(selector);
  const prototipo = input.tagName === 'SELECT' ? HTMLSelectElement.prototype : input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(prototipo, 'value').set.call(input, value);
    input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}

const enviarFormulario = () => act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('Rutas con React Router', () => {
  it('cada vista tiene su URL y la URL se traduce de vuelta a la vista', () => {
    expect(rutaDe('catalog')).toBe('/productos');
    expect(rutaDe('boleta', 15)).toBe('/boleta/15');
    expect(rutaDe('compra-exitosa', 7)).toBe('/compra/exitosa/7');
    expect(vistaDeRuta('/')).toEqual({ view: 'home', id: null });
    expect(vistaDeRuta('/productos/3')).toEqual({ view: 'producto', id: 3 });
    expect(vistaDeRuta('/checkout')).toEqual({ view: 'checkout', id: null });
    expect(vistaDeRuta('/no-existe')).toEqual({ view: 'notfound', id: null });
    expect(vistaDeRuta('/boleta/abc')).toEqual({ view: 'notfound', id: null });
  });

  it('el checkout es para ADMIN y CLIENTE, no para el vendedor ni sin sesión', () => {
    expect(tienePermiso(cliente, 'checkout')).toBeTrue();
    expect(tienePermiso({ role: 'ADMIN' }, 'compra-exitosa')).toBeTrue();
    expect(tienePermiso({ role: 'VENDEDOR' }, 'checkout')).toBeFalse();
    expect(tienePermiso(null, 'checkout')).toBeFalse();
  });

  it('RutaProtegida pide iniciar sesión en el checkout si no hay sesión', () => {
    render(
      <MemoryRouter initialEntries={['/checkout']}>
        <Routes>
          <Route path="/checkout" element={<RutaProtegida vista="checkout" user={null} verificando={false} onLogin={noop} onNavigate={noop}><p className="contenido">Checkout</p></RutaProtegida>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(host.querySelector('.contenido')).toBeNull();
    expect(host.textContent).toContain('Inicia sesión');
    expect(host.querySelector('#login-email')).not.toBeNull();
  });

  it('RutaProtegida devuelve al vendedor a su panel con <Navigate>', () => {
    render(
      <MemoryRouter initialEntries={['/carrito']}>
        <Routes>
          <Route path="/carrito" element={<RutaProtegida vista="cart" user={{ role: 'VENDEDOR' }} verificando={false} onLogin={noop} onNavigate={noop}><p>Carrito</p></RutaProtegida>} />
          <Route path="/ventas" element={<p className="panel">Panel vendedor</p>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(host.querySelector('.panel')).not.toBeNull();
  });

  it('RutaProtegida muestra la página cuando el rol tiene permiso', () => {
    render(
      <MemoryRouter initialEntries={['/checkout']}>
        <Routes>
          <Route path="/checkout" element={<RutaProtegida vista="checkout" user={cliente} verificando={false} onLogin={noop} onNavigate={noop}><p className="contenido">Checkout</p></RutaProtegida>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(host.querySelector('.contenido')).not.toBeNull();
  });
});

describe('Checkout', () => {
  it('valida el teléfono celular chileno', () => {
    expect(validarTelefono('+56 9 1234 5678')).toBe('');
    expect(validarTelefono('912345678')).toBe('');
    expect(validarTelefono('')).toContain('Ingresa');
    expect(validarTelefono('22345678')).toContain('celular válido');
  });

  it('exige los datos de despacho obligatorios', () => {
    const errores = validarEnvio({ name: '', lastName: '', email: 'x', phone: '', region: '', comuna: '', address: '', notes: '' });
    ['name', 'lastName', 'email', 'phone', 'region', 'comuna', 'address'].forEach((campo) => expect(errores[campo]).withContext(campo).not.toBe(''));
    expect(errores.notes).toBe('');
  });

  it('completa nombre, apellidos y correo desde la sesión', () => {
    const iniciales = datosInicialesEnvio(cliente);
    expect(iniciales.name).toBe('Ana');
    expect(iniciales.lastName).toBe('María Pérez');
    expect(iniciales.email).toBe('ana@gmail.com');
    expect(datosInicialesEnvio(cliente, { name: 'Otra' }).name).toBe('Otra');
  });

  it('muestra el resumen con el total y no paga si faltan datos', () => {
    const onPay = jasmine.createSpy('onPay');
    render(<Checkout user={cliente} items={items} discountRate={0.1} onPay={onPay} onNavigate={noop} />);
    expect(host.querySelector('.checkout-total').textContent).toBe('$152.982');
    expect(host.querySelector('.checkout-pay').textContent).toContain('$152.982');
    expect(host.querySelector('#checkout-email').value).toBe('ana@gmail.com');
    enviarFormulario();
    expect(onPay).not.toHaveBeenCalled();
    expect(host.querySelector('#checkout-phone-error').textContent).toContain('teléfono');
    expect(host.querySelector('#checkout-region-error')).not.toBeNull();
  });

  it('paga con los datos completos y envía región y comuna por nombre', () => {
    const onPay = jasmine.createSpy('onPay');
    render(<Checkout user={cliente} items={items} discountRate={0} onPay={onPay} onNavigate={noop} />);
    escribir('#checkout-phone', '+56 9 1234 5678');
    const region = host.querySelector('#checkout-region option:nth-child(2)').value;
    escribir('#checkout-region', region);
    const comuna = host.querySelector('#checkout-comuna option:nth-child(2)').value;
    escribir('#checkout-comuna', comuna);
    escribir('#checkout-address', 'Av. Providencia 1234');
    enviarFormulario();
    expect(onPay).toHaveBeenCalledTimes(1);
    const [, envio] = onPay.calls.mostRecent().args;
    expect(envio.fullName).toBe('Ana María Pérez');
    expect(envio.phone).toBe('+56912345678');
    expect(envio.region).not.toBe('');
    expect(envio.comuna).not.toBe('');
    expect(envio).toEqual(aDatosEnvio(onPay.calls.mostRecent().args[0]));
  });

  it('con el carrito vacío ofrece volver al catálogo', () => {
    const onNavigate = jasmine.createSpy('onNavigate');
    render(<Checkout user={cliente} items={[]} discountRate={0} onPay={noop} onNavigate={onNavigate} />);
    act(() => host.querySelector('button').click());
    expect(onNavigate).toHaveBeenCalledWith('catalog');
  });

  it('traduce los datos de despacho entre la API y el frontend', () => {
    const api = aEnvioApi({ fullName: 'Ana', email: 'a@gmail.com', phone: '912345678', region: 'R', comuna: 'C', address: 'D', notes: '' });
    expect(api).toEqual({ nombreCompleto: 'Ana', correo: 'a@gmail.com', telefono: '912345678', region: 'R', comuna: 'C', direccion: 'D', indicaciones: null });
    const pedido = aPedidoFront({ id: 1, total: 10, detalles: [], envio: { ...api, indicaciones: null } });
    expect(pedido.shipping.address).toBe('D');
    expect(aPedidoFront({ id: 2, total: 10, detalles: [] }).shipping).toBeNull();
  });
});

describe('Resultado del pago', () => {
  const order = {
    id: 7, date: '2026-12-16T10:00:00', total: 169980, discount: 0, receiptNumber: 5,
    items: [{ productId: 4, name: 'Mouse Logitech G502', quantity: 2, subtotal: 169980 }],
    shipping: { fullName: 'Ana Pérez', email: 'ana@gmail.com', phone: '+56912345678', region: 'Valparaíso', comuna: 'Viña del Mar', address: 'Av. Libertad 100', notes: '' },
  };

  it('pago exitoso: muestra el pedido, el despacho y abre la boleta', () => {
    const onViewReceipt = jasmine.createSpy('onViewReceipt');
    render(<PurchaseSuccess order={order} onViewReceipt={onViewReceipt} onNavigate={noop} />);
    expect(host.querySelector('#success-title').textContent).toBe('¡Pago exitoso!');
    expect(host.textContent).toContain('N° 7');
    expect(host.querySelector('address').textContent).toContain('Av. Libertad 100');
    act(() => host.querySelector('.result-receipt').click());
    expect(onViewReceipt).toHaveBeenCalledWith(5);
  });

  it('pago exitoso sin el pedido: ofrece ver mis pedidos', () => {
    render(<PurchaseSuccess order={null} onViewReceipt={noop} onNavigate={noop} />);
    expect(host.textContent).toContain('No encontramos esa compra');
  });

  it('pago fallido: muestra el motivo y permite reintentar', () => {
    const onRetry = jasmine.createSpy('onRetry');
    render(<PurchaseFailure reason="No hay stock suficiente de «RTX»: quedan 3 unidades." onRetry={onRetry} onNavigate={noop} />);
    expect(host.querySelector('#failure-title').textContent).toContain('No se pudo completar el pago');
    expect(host.querySelector('.result-reason').textContent).toContain('quedan 3 unidades');
    expect(host.textContent).toContain('No se realizó ningún cobro');
    act(() => host.querySelector('.result-retry').click());
    expect(onRetry).toHaveBeenCalled();
  });
});
