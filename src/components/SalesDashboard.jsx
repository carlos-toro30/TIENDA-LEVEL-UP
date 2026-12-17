import { useState } from 'react';
import { formatPrice } from '../utils/cart';
import { ESTADOS_PEDIDO, esEstadoFinal, formatDate, infoEstado } from '../utils/pedidos';
import { esVendedor, etiquetaRol, puede } from '../utils/permisos';

const STOCK_BAJO = 5;

function StatusBadge({ status }) {
  const estado = infoEstado(status);
  return <span className={`badge ${estado.badge}`}>{estado.label}</span>;
}

// ---------------------------------------------------------------- productos

function ProductDetail({ product, canEditStock, onUpdateStock, onBack }) {
  const [stock, setStock] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);
  const valid = stock !== '' && Number.isInteger(Number(stock)) && Number(stock) >= 0;

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    await onUpdateStock(product.id, Number(stock));
    setSaving(false);
  };

  return (
    <article className="info-card mt-3 detail-card" aria-label={`Detalle de ${product.name}`}>
      <button className="btn btn-sm btn-outline-light mb-3" type="button" onClick={onBack}>← Volver a la lista</button>
      <div className="row g-4">
        {product.image ? (
          <div className="col-12 col-md-5">
            <img className="detail-image" src={product.image} alt={product.name} />
          </div>
        ) : null}
        <div className="col">
          <span className="text-secondary small">Código {product.id} · {product.category}</span>
          <h3 className="h4 mt-1">{product.name}</h3>
          <p className="text-secondary">{product.description || 'Sin descripción.'}</p>
          <dl className="detail-list">
            <div><dt>Precio</dt><dd>{formatPrice(product.price)}</dd></div>
            <div><dt>Stock</dt><dd>{product.stock} unidades {product.stock <= STOCK_BAJO ? <span className="badge text-bg-warning ms-1">Stock bajo</span> : null}</dd></div>
          </dl>
          {/* Solo el ADMIN puede modificar el stock: al vendedor este formulario ni siquiera se le muestra. */}
          {canEditStock ? (
            <form className="d-flex gap-2 align-items-center mt-3" onSubmit={save}>
              <label className="small text-secondary" htmlFor="stock-edit">Nuevo stock</label>
              <input id="stock-edit" className="form-control form-control-sm stock-input" type="number" min="0" step="1" value={stock} onChange={(event) => setStock(event.target.value)} />
              <button className="btn btn-sm btn-success" type="submit" disabled={!valid || saving || Number(stock) === product.stock}>{saving ? 'Guardando…' : 'Guardar stock'}</button>
            </form>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ProductList({ products, onSelect }) {
  if (!products.length) return <div className="empty-state text-center mt-4">No hay productos registrados.</div>;
  return (
    <div className="table-responsive mt-3">
      <table className="table table-dark table-hover align-middle">
        <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th /></tr></thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.category}</td>
              <td className="text-end">{formatPrice(product.price)}</td>
              <td className="text-end">{product.stock}{product.stock <= STOCK_BAJO ? <span className="badge text-bg-warning ms-2">Bajo</span> : null}</td>
              <td className="text-end"><button className="btn btn-sm btn-outline-success product-detail-btn" type="button" onClick={() => onSelect(product.id)}>Ver detalle</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ------------------------------------------------------------------ órdenes

function OrderDetail({ order, loading, canChangeStatus, onChangeStatus, onViewReceipt, onBack }) {
  const locked = !canChangeStatus || esEstadoFinal(order.status);

  return (
    <article className="info-card mt-3 detail-card" aria-label={`Detalle de la orden ${order.id}`}>
      <button className="btn btn-sm btn-outline-light mb-3" type="button" onClick={onBack}>← Volver a la lista</button>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div>
          <h3 className="h4 mb-1">Orden N° {order.id}</h3>
          <span className="text-secondary small">{formatDate(order.date)}{loading ? ' · actualizando…' : ''}</span>
        </div>
        {/* Cambiar el estado es solo del ADMIN; el vendedor ve el estado como etiqueta. */}
        {locked ? (
          <StatusBadge status={order.status} />
        ) : (
          <select
            className="form-select form-select-sm w-auto"
            aria-label={`Estado de la orden ${order.id}`}
            value={order.status}
            onChange={(event) => {
              const next = event.target.value;
              if (next === 'CANCELADO' && !window.confirm(`¿Cancelar la orden N° ${order.id}? El stock volverá al catálogo y la boleta quedará anulada.`)) return;
              onChangeStatus(order.id, next);
            }}
          >
            {ESTADOS_PEDIDO.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        )}
      </div>

      <dl className="detail-list mt-3">
        <div><dt>Cliente</dt><dd>{order.customerName}</dd></div>
        <div><dt>Correo</dt><dd>{order.customerEmail}</dd></div>
        <div><dt>Unidades</dt><dd>{order.units}</dd></div>
        {order.shipping ? (
          <div className="order-shipping"><dt>Despacho</dt><dd>{order.shipping.address}, {order.shipping.comuna}, {order.shipping.region} · {order.shipping.phone}{order.shipping.notes ? ` · ${order.shipping.notes}` : ''}</dd></div>
        ) : null}
      </dl>

      <div className="table-responsive mt-3">
        <table className="table table-dark table-sm align-middle">
          <thead><tr><th>Código</th><th>Producto</th><th className="text-end">Precio</th><th className="text-end">Cantidad</th><th className="text-end">Subtotal</th></tr></thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId}>
                <td>{item.productId}</td>
                <td>{item.name}</td>
                <td className="text-end">{formatPrice(item.unitPrice)}</td>
                <td className="text-end">{item.quantity}</td>
                <td className="text-end">{formatPrice(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        {order.receiptNumber ? (
          <button className="btn btn-sm btn-outline-success order-receipt-btn" type="button" onClick={() => onViewReceipt(order.receiptNumber)}>Ver boleta N° {order.receiptNumber}</button>
        ) : <span />}
        <div className="text-end small">
          <div className="text-secondary">Subtotal {formatPrice(order.subtotal)}{order.discount > 0 ? ` · Descuento −${formatPrice(order.discount)}` : ''}</div>
          <strong className="order-total">Total {formatPrice(order.total)}</strong>
        </div>
      </div>
    </article>
  );
}

function OrderList({ orders, onSelect }) {
  if (!orders.length) return <div className="empty-state text-center mt-4">Aún no hay órdenes.</div>;
  return (
    <div className="table-responsive mt-3">
      <table className="table table-dark table-hover align-middle sales-table">
        <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th className="text-end">Total</th><th>Estado</th><th /></tr></thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{formatDate(order.date)}</td>
              <td>{order.customerName}<span className="d-block small text-secondary">{order.customerEmail}</span></td>
              <td className="text-end">{formatPrice(order.total)}</td>
              <td><StatusBadge status={order.status} /></td>
              <td className="text-end"><button className="btn btn-sm btn-outline-success order-detail-btn" type="button" onClick={() => onSelect(order.id)}>Ver detalle</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// -------------------------------------------------------------------- panel

// Panel de productos y órdenes. Vista restringida a ADMIN y VENDEDOR.
//
//   VENDEDOR (según el caso): solo VISUALIZA la lista de productos y su detalle,
//   y la lista de órdenes y su detalle. No ve ningún botón ni formulario para
//   modificar nada.
//   ADMIN: lo mismo, más cambiar el estado de una orden y el stock de un producto.
export function SalesDashboard({ user, orders, products, loading, error, onRetry, onChangeStatus, onUpdateStock, onViewReceipt, onLoadOrderDetail }) {
  const [tab, setTab] = useState('products');
  const [productId, setProductId] = useState(null);
  const [orderDetail, setOrderDetail] = useState({ id: null, data: null, loading: false });
  const canChangeStatus = puede(user, 'pedidos:cambiar-estado');
  const canEditStock = puede(user, 'productos:stock');
  const vendedor = esVendedor(user);

  const selectedProduct = products.find((product) => product.id === productId);
  // Detalle pedido a la API (GET /pedidos/{id}); mientras llega se muestra la
  // versión de la lista. El estado se toma de la lista, que se actualiza al cambiarlo.
  const listedOrder = orders.find((order) => order.id === orderDetail.id);
  const selectedOrder = orderDetail.data
    ? { ...orderDetail.data, status: listedOrder?.status ?? orderDetail.data.status }
    : listedOrder;

  const openOrder = async (id) => {
    setOrderDetail({ id, data: null, loading: Boolean(onLoadOrderDetail) });
    if (!onLoadOrderDetail) return;
    try {
      const data = await onLoadOrderDetail(id);
      setOrderDetail((current) => (current.id === id ? { id, data, loading: false } : current));
    } catch {
      setOrderDetail((current) => (current.id === id ? { ...current, loading: false } : current));
    }
  };

  const changeTab = (next) => {
    setTab(next);
    setProductId(null);
    setOrderDetail({ id: null, data: null, loading: false });
  };

  const pending = orders.filter((order) => !esEstadoFinal(order.status)).length;

  return (
    <section aria-labelledby="sales-title">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
        <div>
          <p className="eyebrow">{vendedor ? 'Panel del vendedor' : 'Órdenes'} · {etiquetaRol(user?.role)}</p>
          <h2 id="sales-title">Productos y órdenes</h2>
          {vendedor ? <p className="text-secondary mb-0 small">Vista de solo lectura.</p> : null}
        </div>
        <button className="btn btn-outline-light btn-sm" type="button" onClick={onRetry}>Actualizar</button>
      </div>

      <div className="row g-3 mt-2">
        <div className="col-12 col-md-4"><div className="info-card"><span className="text-secondary small">Productos</span><strong className="d-block fs-3">{products.length}</strong></div></div>
        <div className="col-12 col-md-4"><div className="info-card"><span className="text-secondary small">Órdenes</span><strong className="d-block fs-3">{orders.length}</strong></div></div>
        <div className="col-12 col-md-4"><div className="info-card"><span className="text-secondary small">Órdenes por atender</span><strong className="d-block fs-3 sales-metric">{pending}</strong></div></div>
      </div>

      <ul className="nav nav-tabs mt-4" role="tablist">
        <li className="nav-item" role="presentation">
          <button className={`nav-link ${tab === 'products' ? 'active' : ''}`} type="button" role="tab" aria-selected={tab === 'products'} onClick={() => changeTab('products')}>Productos</button>
        </li>
        <li className="nav-item" role="presentation">
          <button className={`nav-link ${tab === 'orders' ? 'active' : ''}`} type="button" role="tab" aria-selected={tab === 'orders'} onClick={() => changeTab('orders')}>Órdenes</button>
        </li>
      </ul>

      {loading ? (
        <div className="empty-state text-center mt-4" role="status">
          <div className="spinner-border text-success" aria-hidden="true" />
          <p className="mt-3 mb-0">Cargando…</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger mt-4" role="alert">
          <p>{error}</p>
          <button className="btn btn-outline-danger" type="button" onClick={onRetry}>Reintentar</button>
        </div>
      ) : tab === 'products' ? (
        selectedProduct
          ? <ProductDetail key={`${selectedProduct.id}-${selectedProduct.stock}`} product={selectedProduct} canEditStock={canEditStock} onUpdateStock={onUpdateStock} onBack={() => setProductId(null)} />
          : <ProductList products={products} onSelect={setProductId} />
      ) : selectedOrder ? (
        <OrderDetail order={selectedOrder} loading={orderDetail.loading} canChangeStatus={canChangeStatus} onChangeStatus={onChangeStatus} onViewReceipt={onViewReceipt} onBack={() => setOrderDetail({ id: null, data: null, loading: false })} />
      ) : (
        <OrderList orders={orders} onSelect={openOrder} />
      )}
    </section>
  );
}
