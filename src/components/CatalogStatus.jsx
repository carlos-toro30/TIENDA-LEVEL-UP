// Los tres estados de toda pantalla que pide datos a una API:
// cargando, error (con botón Reintentar) y datos listos (children).
export function CatalogStatus({ loading, error, onRetry, children }) {
  if (loading) {
    return (
      <div className="empty-state text-center" role="status">
        <div className="spinner-border text-success" aria-hidden="true" />
        <p className="mt-3 mb-0">Cargando productos…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <h3 className="h5 alert-heading">No pudimos cargar el catálogo</h3>
        <p>{error}</p>
        <button className="btn btn-outline-danger" type="button" onClick={onRetry}>Reintentar</button>
      </div>
    );
  }

  return children;
}
