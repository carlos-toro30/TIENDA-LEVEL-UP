// Estados de un pedido (los mismos del enum EstadoPedido de la API).
export const ESTADOS_PEDIDO = [
  { value: 'PENDIENTE', label: 'Pendiente', badge: 'text-bg-secondary' },
  { value: 'PREPARANDO', label: 'Preparando', badge: 'text-bg-info' },
  { value: 'ENVIADO', label: 'Enviado', badge: 'text-bg-primary' },
  { value: 'ENTREGADO', label: 'Entregado', badge: 'text-bg-success' },
  { value: 'CANCELADO', label: 'Cancelado', badge: 'text-bg-danger' },
];

export function infoEstado(status) {
  return ESTADOS_PEDIDO.find((estado) => estado.value === status) ?? { value: status, label: status, badge: 'text-bg-secondary' };
}

// Un pedido entregado o cancelado ya no se puede modificar (la API responde 409).
export function esEstadoFinal(status) {
  return status === 'ENTREGADO' || status === 'CANCELADO';
}

export function formatDate(iso) {
  if (!iso) return '';
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? iso
    : fecha.toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
}
