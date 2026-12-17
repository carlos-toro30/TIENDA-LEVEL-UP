import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ProductCard } from '../src/components/ProductCard';
import { ProductDetail } from '../src/components/ProductDetail';
import { VideoEmbed } from '../src/components/VideoEmbed';
import { BLOGS } from '../src/data/blogs';
import { addToCart } from '../src/utils/cart';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const consola = { id: 1, name: 'PlayStation 5', category: 'Consolas', price: 750990, stock: 5, description: 'Consola', image: 'x.png' };
const otra = { id: 2, name: 'Xbox Series X', category: 'Consolas', price: 650990, stock: 3, description: 'Otra consola', image: 'y.png' };
const teclado = { id: 3, name: 'Teclado', category: 'Periféricos', price: 50000, stock: 9, description: 'Teclado', image: 'z.png' };

describe('Detalle de producto, blog y video', () => {
  let host;
  let root;
  const render = (element) => act(() => root.render(element));

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('el carrito suma la cantidad elegida en el detalle', () => {
    expect(addToCart([], consola, 3)[0].quantity).toBe(3);
    expect(addToCart([{ ...consola, quantity: 2 }], consola, 3)[0].quantity).toBe(5);
  });

  it('la tarjeta abre el detalle al hacer clic en el nombre', () => {
    const onOpen = jasmine.createSpy('onOpen');
    render(<ProductCard product={consola} onAdd={() => {}} onOpen={onOpen} />);
    act(() => host.querySelector('.card-title a').click());
    expect(onOpen).toHaveBeenCalledWith(1);
  });

  it('el detalle muestra nombre, precio, stock y productos relacionados de su categoría', () => {
    render(<ProductDetail product={consola} products={[consola, otra, teclado]} onAdd={() => {}} onNavigate={() => {}} onOpen={() => {}} />);
    expect(host.querySelector('h2').textContent).toBe('PlayStation 5');
    expect(host.textContent).toContain('$750.990');
    expect(host.textContent).toContain('Stock disponible: 5');
    expect(host.textContent).toContain('Xbox Series X');
    expect(host.textContent).not.toContain('Teclado');
  });

  it('el detalle agrega al carrito la cantidad seleccionada', () => {
    const onAdd = jasmine.createSpy('onAdd');
    render(<ProductDetail product={consola} products={[consola]} onAdd={onAdd} onNavigate={() => {}} onOpen={() => {}} />);
    const select = host.querySelector('#detalle-cantidad');
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    act(() => { setter.call(select, '3'); select.dispatchEvent(new Event('change', { bubbles: true })); });
    act(() => [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Añadir')).click());
    expect(onAdd).toHaveBeenCalledWith(consola, 3);
  });

  it('un producto sin stock no se puede añadir', () => {
    render(<ProductDetail product={{ ...consola, stock: 0 }} products={[]} onAdd={() => {}} onNavigate={() => {}} onOpen={() => {}} />);
    expect([...host.querySelectorAll('button')].find((b) => b.textContent.includes('Agotado')).disabled).toBeTrue();
  });

  it('hay blogs con descripción corta y detalle largo', () => {
    expect(BLOGS.length).toBeGreaterThanOrEqual(2);
    BLOGS.forEach((b) => {
      expect(b.title).toBeTruthy();
      expect(b.text).toBeTruthy();
      expect(b.body.length).toBeGreaterThan(1);
    });
  });

  it('el video embebido tiene controles y texto descriptivo', () => {
    render(<VideoEmbed />);
    const video = host.querySelector('video');
    expect(video.hasAttribute('controls')).toBeTrue();
    expect(video.querySelector('source').getAttribute('src')).toContain('.mp4');
    expect(host.querySelector('figcaption').textContent).toContain('Level-Up Gamer');
  });
});
