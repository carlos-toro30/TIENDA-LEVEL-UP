// Campo de formulario reutilizable: label asociado, input/select/textarea,
// atributos de accesibilidad y autocompletado, mensaje de error y ayuda.
export function Campo({
  id, name, label, tipo = 'text', valor, error, ayuda, opciones, sugerencias,
  alCambiar, alSalir, autoComplete, maxLength, requerido = false, ...resto
}) {
  const claseBase = tipo === 'select' ? 'form-select' : 'form-control';
  const props = {
    id,
    name,
    value: valor,
    onChange: alCambiar,
    onBlur: alSalir,
    autoComplete,
    maxLength,
    className: `${claseBase} ${error ? 'is-invalid' : ''}`,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined,
    'aria-required': requerido ? 'true' : undefined,
    ...resto,
  };
  const idLista = sugerencias ? `${id}-sugerencias` : undefined;

  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{label}{requerido ? <span className="text-danger" aria-hidden="true"> *</span> : null}</label>
      {tipo === 'select' ? (
        <select {...props}>
          {opciones.map((op) => <option key={op.valor} value={op.valor}>{op.texto}</option>)}
        </select>
      ) : tipo === 'textarea' ? (
        <textarea rows="5" {...props} />
      ) : (
        <input type={tipo} list={idLista} {...props} />
      )}
      {sugerencias ? <datalist id={idLista}>{sugerencias.map((s) => <option key={s} value={s} />)}</datalist> : null}
      {error ? <div className="invalid-feedback d-block" id={`${id}-error`} role="alert">{error}</div> : null}
      {!error && ayuda ? <div className="form-text" id={`${id}-ayuda`}>{ayuda}</div> : null}
    </div>
  );
}
