import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { CartView } from '../src/components/CartView';
import { LoginForm } from '../src/components/LoginForm';
import { MyOrders } from '../src/components/MyOrders';
import { ProductCard } from '../src/components/ProductCard';
import { Receipt } from '../src/components/Receipt';
import { RegisterForm } from '../src/components/RegisterForm';
import { SalesDashboard } from '../src/components/SalesDashboard';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const product = {
  id: 1,
  name: 'PlayStation 5',
  category: 'Consolas',
  price: 750990,
  description: 'Consola de prueba',
  image: 'https://placehold.co/200x120',
};

let host;
let root;

function render(element) {
  act(() => root.render(element));
}

function updateInput(selector, value) {
  const input = host.querySelector(selector);
  const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, 'value').set;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function updateSelect(selector, value) {
  const select = host.querySelector(selector);
  const setter = Object.getOwnPropertyDescriptor(select.constructor.prototype, 'value').set;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('Componentes frontend React', () => {
  it('renderiza el nombre, precio y categoría del producto', () => {
    render(<ProductCard product={product} onAdd={() => {}} />);
    expect(host.querySelector('h3').textContent).toContain('PlayStation 5');
    expect(host.querySelector('.product-price').textContent).toBe('$750.990');
    expect(host.querySelector('.product-category').textContent).toBe('Consolas');
  });

  it('ejecuta la función recibida por props al agregar un producto', () => {
    const onAdd = jasmine.createSpy('onAdd');
    render(<ProductCard product={product} onAdd={onAdd} />);
    act(() => host.querySelector('button').click());
    expect(onAdd).toHaveBeenCalledWith(product);
  });

  it('muestra errores cuando se envía el login vacío', () => {
    render(<LoginForm onSubmit={() => {}} onNavigate={() => {}} />);
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(host.querySelector('.invalid-feedback').textContent).toContain('correo');
    expect(host.querySelectorAll('.invalid-feedback').length).toBe(2);
  });

  it('envía las credenciales válidas del login mediante props', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<LoginForm onSubmit={onSubmit} onNavigate={() => {}} />);
    updateInput('#login-email', 'gamer@gmail.com');
    updateInput('#login-password', '123456');
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(onSubmit).toHaveBeenCalledWith({ email: 'gamer@gmail.com', password: '123456' });
  });

  it('valida que el registro tenga una contraseña confirmada', () => {
    render(<RegisterForm onSubmit={() => {}} onNavigate={() => {}} />);
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(host.querySelectorAll('.invalid-feedback').length).toBe(9);
  });

  it('envía el formulario de registro válido', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<RegisterForm onSubmit={onSubmit} onNavigate={() => {}} />);
    updateInput('#register-run', '111111111');
    updateInput('#register-name', 'Player');
    updateInput('#register-lastname', 'One');
    updateInput('#register-email', 'player@gmail.com');
    updateSelect('#register-region', '1000');
    updateSelect('#register-comuna', '1001');
    updateInput('#register-address', 'Av. Siempre Viva 123');
    updateInput('#register-password', '123456');
    updateInput('#register-confirm-password', '123456');
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(onSubmit).toHaveBeenCalledWith(jasmine.objectContaining({ name: 'Player', lastName: 'One', email: 'player@gmail.com', password: '123456', run: '111111111' }));
  });

  it('renderiza el estado vacío del carrito y permite volver al catálogo', () => {
    const onNavigate = jasmine.createSpy('onNavigate');
    render(<CartView items={[]} discountRate={0} onRemove={() => {}} onApplyCoupon={() => {}} onCheckout={() => {}} onNavigate={onNavigate} />);
    expect(host.textContent).toContain('Tu carrito está vacío');
    act(() => host.querySelector('button').click());
    expect(onNavigate).toHaveBeenCalledWith('catalog');
  });

  it('aplica un cupón válido desde el DOM del carrito', () => {
    const onApplyCoupon = jasmine.createSpy('onApplyCoupon');
    render(<CartView items={[{ ...product, quantity: 1 }]} discountRate={0} onRemove={() => {}} onApplyCoupon={onApplyCoupon} onCheckout={() => {}} onNavigate={() => {}} />);
    updateInput('#coupon-input', 'LEVELUP10');
    act(() => host.querySelector('.coupon-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(onApplyCoupon).toHaveBeenCalledWith(0.1);
    expect(host.textContent).toContain('Cupón LEVELUP10 aplicado');
  });
});

describe('Pedidos y panel de ventas', () => {
  const orders = [
    { id: 2, receiptNumber: 2, date: '2026-12-15T20:00:00', status: 'PENDIENTE', customerName: 'Ana', customerEmail: 'ana@x.cl', units: 1, subtotal: 750990, discount: 0, total: 750990, items: [{ productId: 1, name: 'PlayStation 5', unitPrice: 750990, quantity: 1, subtotal: 750990 }] },
    { id: 1, date: '2026-12-14T10:00:00', status: 'ENTREGADO', customerName: 'Ana', customerEmail: 'ana@x.cl', units: 1, subtotal: 59990, discount: 0, total: 59990, items: [{ productId: 11, name: 'Mando', unitPrice: 59990, quantity: 1, subtotal: 59990 }] },
  ];
  const products = [{ ...product, stock: 3 }];
  const noop = () => {};

  it('"Mis pedidos" muestra cada pedido con su estado y total', () => {
    render(<MyOrders orders={orders} loading={false} error={null} onRetry={noop} onNavigate={noop} />);
    expect(host.querySelectorAll('.order-card').length).toBe(2);
    expect(host.textContent).toContain('Pedido N° 2');
    expect(host.querySelector('.order-status').textContent).toBe('Pendiente');
  });

  it('el vendedor ve la lista y el detalle de productos, sin poder modificarlos', () => {
    render(<SalesDashboard user={{ role: 'VENDEDOR' }} orders={orders} products={products} loading={false} error={null} onRetry={noop} onChangeStatus={noop} onUpdateStock={noop} />);
    expect(host.textContent).toContain('Vista de solo lectura');
    expect(host.querySelectorAll('tbody tr').length).toBe(1);
    act(() => host.querySelector('.product-detail-btn').click());
    expect(host.querySelector('.detail-card h3').textContent).toBe('PlayStation 5');
    expect(host.textContent).toContain('Consola de prueba');
    expect(host.querySelector('form')).toBeNull();
    expect(host.querySelector('input')).toBeNull();
  });

  it('el vendedor ve la lista y el detalle de órdenes, sin poder cambiar su estado', async () => {
    const detalle = { ...orders[0], customerName: 'Ana (detalle API)' };
    const onLoadOrderDetail = jasmine.createSpy('onLoadOrderDetail').and.returnValue(Promise.resolve(detalle));
    render(<SalesDashboard user={{ role: 'VENDEDOR' }} orders={orders} products={products} loading={false} error={null} onRetry={noop} onChangeStatus={noop} onUpdateStock={noop} onViewReceipt={noop} onLoadOrderDetail={onLoadOrderDetail} />);
    act(() => [...host.querySelectorAll('[role="tab"]')].find((tab) => tab.textContent === 'Órdenes').click());
    expect(host.querySelectorAll('.order-detail-btn').length).toBe(2);
    expect(host.querySelector('select')).toBeNull();
    await act(async () => host.querySelector('.order-detail-btn').click());
    expect(onLoadOrderDetail).toHaveBeenCalledWith(2);
    expect(host.querySelector('.detail-card h3').textContent).toBe('Orden N° 2');
    expect(host.textContent).toContain('Ana (detalle API)');
    expect(host.querySelector('select')).toBeNull();
    expect(host.querySelector('.order-receipt-btn')).not.toBeNull();
  });

  it('el administrador sí puede cambiar el estado y el stock', async () => {
    const onChangeStatus = jasmine.createSpy('onChangeStatus');
    const onUpdateStock = jasmine.createSpy('onUpdateStock').and.returnValue(Promise.resolve());
    render(<SalesDashboard user={{ role: 'ADMIN' }} orders={orders} products={products} loading={false} error={null} onRetry={noop} onChangeStatus={onChangeStatus} onUpdateStock={onUpdateStock} />);

    act(() => host.querySelector('.product-detail-btn').click());
    updateInput('.stock-input', '20');
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(onUpdateStock).toHaveBeenCalledWith(1, 20);

    act(() => [...host.querySelectorAll('[role="tab"]')].find((tab) => tab.textContent === 'Órdenes').click());
    await act(async () => host.querySelector('.order-detail-btn').click());
    const select = host.querySelector('select');
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    act(() => {
      setter.call(select, 'ENVIADO');
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(onChangeStatus).toHaveBeenCalledWith(2, 'ENVIADO');
  });
});

describe('Boleta', () => {
  const receipt = {
    number: 15, issuedAt: '2026-12-15T20:00:00', orderId: 7, customerName: 'Ana', customerEmail: 'ana@x.cl',
    subtotal: 169980, discount: 16998, net: 128556, tax: 24426, total: 152982, voided: false,
    lines: [{ line: 1, code: 4, description: 'Mouse Logitech G502', quantity: 2, unitPrice: 84990, total: 169980 }],
  };
  const noop = () => {};

  it('muestra el número, el detalle y el desglose neto + IVA', () => {
    render(<Receipt receipt={receipt} loading={false} error={null} onRetry={noop} onBack={noop} />);
    expect(host.querySelector('#receipt-title').textContent).toBe('N° 000015');
    expect(host.querySelectorAll('.receipt-table tbody tr').length).toBe(1);
    expect(host.textContent).toContain('Mouse Logitech G502');
    expect(host.textContent).toContain('IVA (19 %)');
    expect(host.querySelector('.receipt-total').textContent).toContain('$152.982');
    expect(host.querySelector('.receipt-stamp')).toBeNull();
  });

  it('marca la boleta como anulada', () => {
    render(<Receipt receipt={{ ...receipt, voided: true }} loading={false} error={null} onRetry={noop} onBack={noop} />);
    expect(host.querySelector('.receipt-stamp').textContent).toBe('ANULADA');
  });

  it('"Mis pedidos" abre la boleta del pedido', () => {
    const onViewReceipt = jasmine.createSpy('onViewReceipt');
    const order = { id: 7, receiptNumber: 15, date: '2026-12-15T20:00:00', status: 'PENDIENTE', total: 152982, discount: 0, items: [] };
    render(<MyOrders orders={[order]} loading={false} error={null} onRetry={noop} onNavigate={noop} onViewReceipt={onViewReceipt} />);
    act(() => host.querySelector('.receipt-link').click());
    expect(onViewReceipt).toHaveBeenCalledWith(15);
  });
});
