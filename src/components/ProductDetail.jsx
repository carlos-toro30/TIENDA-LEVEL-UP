import { useState } from 'react';
import { formatPrice } from '../utils/cart';
import { ProductCard } from './ProductCard';

// Detalle de un producto: migas de pan, imagen, descripción, selector de
// cantidad, botón para añadir al carrito y productos relacionados.
export function ProductDetail({ product, products = [], onAdd, onNavigate, onOpen }) {
  const maximo = Math.max(1, Math.min(product.stock ?? 10, 10));
  const [quantity, setQuantity] = useState(1);
  const soldOut = product.stock === 0;
  const relacionados = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);

  return (
    <article aria-labelledby="detalle-titulo">
      <nav aria-label="Ruta de navegación" className="mb-4">
        <ol className="breadcrumb mb-0">
          <li className="breadcrumb-item"><a href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>Inicio</a></li>
          <li className="breadcrumb-item"><a href="/productos" onClick={(e) => { e.preventDefault(); onNavigate('catalog'); }}>Productos</a></li>
          <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
        </ol>
      </nav>
      <div className="row g-5">
        <div className="col-12 col-md-6">
          <img className="img-fluid rounded detail-image" src={product.image} alt={product.name} />
        </div>
        <div className="col-12 col-md-6">
          <span className="article-tag">{product.category}</span>
          <h2 id="detalle-titulo" className="mt-3">{product.name}</h2>
          <p className="product-price display-6">{formatPrice(product.price)}</p>
          <p className="text-secondary">{product.description}</p>
          <p className="small">{soldOut ? 'Sin stock disponible.' : `Stock disponible: ${product.stock}`}</p>
          <div className="row g-2 align-items-end">
            <div className="col-5 col-sm-4">
              <label className="form-label" htmlFor="detalle-cantidad">Cantidad</label>
              <select id="detalle-cantidad" className="form-select" value={quantity} disabled={soldOut} onChange={(e) => setQuantity(Number(e.target.value))}>
                {Array.from({ length: maximo }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="col">
              <button className="btn btn-success w-100" type="button" disabled={soldOut} onClick={() => onAdd(product, quantity)}>
                {soldOut ? 'Agotado' : 'Añadir al carrito'}
              </button>
            </div>
          </div>
        </div>
      </div>
      {relacionados.length ? (
        <section className="mt-5" aria-labelledby="relacionados-titulo">
          <h3 id="relacionados-titulo" className="h5 mb-3">Productos relacionados</h3>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {relacionados.map((p) => <div className="col" key={p.id}><ProductCard product={p} onAdd={(item) => onAdd(item, 1)} onOpen={onOpen} /></div>)}
          </div>
        </section>
      ) : null}
    </article>
  );
}
