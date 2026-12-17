import { formatPrice } from '../utils/cart';
import { formatDate } from '../utils/pedidos';

// Paso 3 de la compra. Dos pantallas: pago exitoso y pago fallido.

export function PurchaseSuccess({ order, loading = false, onViewReceipt, onNavigate }) {
  if (loading) {
    return <div className="empty-state text-center" role="status">Cargando tu compra…</div>;
  }
  if (!order) {
    return (
      <div className="empty-state text-center" role="alert">
        <p>No encontramos esa compra entre tus pedidos.</p>
        <button className="btn btn-success" type="button" onClick={() => onNavigate('pedidos')}>Ver mis pedidos</button>
      </div>
    );
  }

  const envio = order.shipping;
  return (
    <section className="purchase-result purchase-success" aria-labelledby="success-title">
      <div className="result-icon" aria-hidden="true">✓</div>
      <h2 id="success-title">¡Pago exitoso!</h2>
      <p className="lead mb-1">Tu pedido <strong>N° {order.id}</strong> fue confirmado.</p>
      <p className="text-secondary">{formatDate(order.date)}</p>

      <div className="row g-4 mt-2 text-start">
        <div className="col-12 col-md-6">
          <div className="info-card h-100">
            <h3 className="h6 text-secondary text-uppercase">Despacho</h3>
            {envio ? (
              <address className="mb-0">
                <strong>{envio.fullName}</strong><br />
                {envio.address}<br />
                {envio.comuna}, {envio.region}<br />
                {envio.phone} · {envio.email}
                {envio.notes ? <><br /><span className="text-secondary">{envio.notes}</span></> : null}
              </address>
            ) : <p className="mb-0 text-secondary">Sin datos de despacho.</p>}
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="info-card h-100">
            <h3 className="h6 text-secondary text-uppercase">Productos</h3>
            <ul className="list-unstyled mb-2">
              {order.items.map((item) => (
                <li key={item.productId} className="summary-line"><span>{item.quantity} × {item.name}</span><span>{formatPrice(item.subtotal)}</span></li>
              ))}
            </ul>
            {order.discount > 0 ? <div className="summary-line small text-secondary"><span>Descuento</span><span>−{formatPrice(order.discount)}</span></div> : null}
            <div className="summary-line summary-total"><span>Total pagado</span><strong className="order-total">{formatPrice(order.total)}</strong></div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
        {order.receiptNumber ? (
          <button className="btn btn-success result-receipt" type="button" onClick={() => onViewReceipt(order.receiptNumber)}>Ver boleta N° {order.receiptNumber}</button>
        ) : null}
        <button className="btn btn-outline-light" type="button" onClick={() => onNavigate('pedidos')}>Mis pedidos</button>
        <button className="btn btn-outline-light" type="button" onClick={() => onNavigate('catalog')}>Seguir comprando</button>
      </div>
    </section>
  );
}

export function PurchaseFailure({ reason, onRetry, onNavigate }) {
  return (
    <section className="purchase-result purchase-failure" aria-labelledby="failure-title">
      <div className="result-icon" aria-hidden="true">✕</div>
      <h2 id="failure-title">No se pudo completar el pago</h2>
      <div className="alert alert-danger d-inline-block mt-2 mb-3 result-reason" role="alert">
        {reason || 'Ocurrió un problema al procesar tu compra.'}
      </div>
      <p className="text-secondary">No se realizó ningún cobro. Tu carrito y tus datos de despacho se conservaron.</p>
      <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
        <button className="btn btn-success result-retry" type="button" onClick={onRetry}>Reintentar pago</button>
        <button className="btn btn-outline-light" type="button" onClick={() => onNavigate('cart')}>Volver al carrito</button>
      </div>
    </section>
  );
}
