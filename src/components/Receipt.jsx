import { formatPrice } from '../utils/cart';
import { formatDate } from '../utils/pedidos';

// Boleta de venta con su detalle. Se puede imprimir o guardar como PDF desde
// el navegador (los estilos @media print ocultan el menú y los botones).
export function Receipt({ receipt, loading, error, onRetry, onBack, backLabel = 'Volver' }) {
  if (loading) {
    return (
      <div className="empty-state text-center" role="status">
        <div className="spinner-border text-success" aria-hidden="true" />
        <p className="mt-3 mb-0">Cargando boleta…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <p>{error}</p>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-danger" type="button" onClick={onRetry}>Reintentar</button>
          <button className="btn btn-outline-light" type="button" onClick={onBack}>{backLabel}</button>
        </div>
      </div>
    );
  }

  if (!receipt) return null;

  return (
    <section className="receipt-wrapper" aria-labelledby="receipt-title">
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3 no-print">
        <button className="btn btn-outline-light" type="button" onClick={onBack}>← {backLabel}</button>
        <button className="btn btn-success" type="button" onClick={() => window.print()}>Imprimir / guardar PDF</button>
      </div>

      <article className={`receipt ${receipt.voided ? 'receipt-voided' : ''}`}>
        {receipt.voided ? <div className="receipt-stamp" aria-label="Boleta anulada">ANULADA</div> : null}

        <header className="receipt-header">
          <div>
            <h2 className="receipt-brand">Level-Up Gamer</h2>
            <p className="receipt-muted mb-0">Tienda online de productos gaming</p>
          </div>
          <div className="receipt-folio">
            <span>Boleta de venta</span>
            <strong id="receipt-title">N° {String(receipt.number).padStart(6, '0')}</strong>
          </div>
        </header>

        <dl className="receipt-info">
          <div><dt>Fecha de emisión</dt><dd>{formatDate(receipt.issuedAt)}</dd></div>
          <div><dt>Pedido</dt><dd>N° {receipt.orderId}</dd></div>
          <div><dt>Cliente</dt><dd>{receipt.customerName}</dd></div>
          <div><dt>Correo</dt><dd>{receipt.customerEmail}</dd></div>
        </dl>

        <h3 className="receipt-section">Detalle</h3>
        <table className="receipt-table">
          <thead>
            <tr><th>#</th><th>Código</th><th>Descripción</th><th className="text-end">Cant.</th><th className="text-end">P. unitario</th><th className="text-end">Total</th></tr>
          </thead>
          <tbody>
            {receipt.lines.map((line) => (
              <tr key={line.line}>
                <td>{line.line}</td>
                <td>{line.code}</td>
                <td>{line.description}</td>
                <td className="text-end">{line.quantity}</td>
                <td className="text-end">{formatPrice(line.unitPrice)}</td>
                <td className="text-end">{formatPrice(line.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="receipt-totals">
          <div><dt>Subtotal</dt><dd>{formatPrice(receipt.subtotal)}</dd></div>
          {receipt.discount > 0 ? <div><dt>Descuento (cupón)</dt><dd>−{formatPrice(receipt.discount)}</dd></div> : null}
          <div><dt>Monto neto</dt><dd>{formatPrice(receipt.net)}</dd></div>
          <div><dt>IVA (19 %)</dt><dd>{formatPrice(receipt.tax)}</dd></div>
          <div className="receipt-total"><dt>Total</dt><dd>{formatPrice(receipt.total)}</dd></div>
        </dl>

        <p className="receipt-note">Documento de demostración del proyecto Level-Up Gamer. No tiene validez tributaria.</p>
      </article>
    </section>
  );
}
