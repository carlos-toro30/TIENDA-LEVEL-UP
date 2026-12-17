import { formatPrice } from '../utils/cart';

export function ProductCard({ product, onAdd, onOpen }) {
  // El stock lo mantiene la API; si llega en 0 no se puede agregar al carrito.
  const soldOut = product.stock === 0;

  return (
    <article className="card product-card h-100">
      <div className="product-image-wrapper">
        <a href={`/productos/${product.id}`} onClick={(e) => { if (onOpen) { e.preventDefault(); onOpen(product.id); } }} aria-label={`Ver detalle de ${product.name}`}>
          <img className="card-img-top product-image" src={product.image} alt={product.name} loading="lazy" />
        </a>
        <span className="product-category">{product.category}</span>
      </div>
      <div className="card-body d-flex flex-column">
        <h3 className="h5 card-title"><a className="text-reset text-decoration-none" href={`/productos/${product.id}`} onClick={(e) => { if (onOpen) { e.preventDefault(); onOpen(product.id); } }}>{product.name}</a></h3>
        <p className="card-text text-secondary flex-grow-1">{product.description}</p>
        <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
          <strong className="product-price">{formatPrice(product.price)}</strong>
          <button
            className="btn btn-success"
            type="button"
            aria-label={`Agregar ${product.name} al carrito`}
            disabled={soldOut}
            onClick={() => onAdd(product)}
          >
            {soldOut ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      </div>
    </article>
  );
}
