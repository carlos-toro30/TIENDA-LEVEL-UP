import { formatPrice } from '../utils/cart';
import { formatDate, infoEstado } from '../utils/pedidos';

// "Mis pedidos": vista restringida a usuarios con sesión (cualquier rol).
// Muestra solo los pedidos del usuario del token (GET /api/pedidos/mios).
export function MyOrders({ orders, loading, error, onRetry, onNavigate, onViewReceipt }) {
  return (
    <section aria-labelledby="orders-title">
      <p className="eyebrow">Tu cuenta</p>
      <h2 id="orders-title">Mis pedidos</h2>

      {loading ? (
        <div className="empty-state text-center mt-4" role="status">
          <div className="spinner-border text-success" aria-hidden="true" />
          <p className="mt-3 mb-0">Cargando tus pedidos…</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger mt-4" role="alert">
          <p>{error}</p>
          <button className="btn btn-outline-danger" type="button" onClick={onRetry}>Reintentar</button>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state text-center mt-4">
          <p>Todavía no tienes pedidos.</p>
          <button className="btn btn-success" type="button" onClick={() => onNavigate('catalog')}>Ir al catálogo</button>
        </div>
      ) : (
        <div className="d-grid gap-4 mt-4">
          {orders.map((order) => {
            const estado = infoEstado(order.status);
            return (
              <article className="info-card order-card" key={order.id} aria-label={`Pedido ${order.id}`}>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <div>
                    <h3 className="h5 mb-1">Pedido N° {order.id}</h3>
                    <span className="text-secondary small">{formatDate(order.date)}</span>
                  </div>
                  <span className={`badge ${estado.badge} order-status`}>{estado.label}</span>
                </div>
                <div className="table-responsive">
                  <table className="table table-dark table-sm align-middle mb-3">
                    <thead><tr><th>Producto</th><th className="text-end">Precio</th><th className="text-end">Cantidad</th><th className="text-end">Subtotal</th></tr></thead>
                    <tbody>
                      {order.items.map((item) => (
                        <tr key={item.productId}>
                          <td>{item.name}</td>
                          <td className="text-end">{formatPrice(item.unitPrice)}</td>
                          <td className="text-end">{item.quantity}</td>
                          <td className="text-end">{formatPrice(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="d-flex flex-wrap justify-content-end align-items-center gap-4 small">
                  {order.receiptNumber ? (
                    <button className="btn btn-sm btn-outline-success me-auto receipt-link" type="button" onClick={() => onViewReceipt(order.receiptNumber)}>
                      Ver boleta N° {order.receiptNumber}
                    </button>
                  ) : null}
                  {order.discount > 0 ? <span className="text-secondary">Descuento: −{formatPrice(order.discount)}</span> : null}
                  <strong className="order-total">Total: {formatPrice(order.total)}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
