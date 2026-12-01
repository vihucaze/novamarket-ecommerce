/**
 * Presentation metadata for the order status returned by the API.
 *
 * The checkout page must never guess the status: it renders whatever the
 * `POST /orders` response carried. This module only translates that value into
 * a label and a badge class, and shows unknown statuses verbatim so a new
 * backend state is visible instead of silently mislabelled.
 */

const STATUS_META = {
  pending: { label: 'Pendiente', badgeClass: 'badge-warning' },
  paid: { label: 'Pagado', badgeClass: 'badge-info' },
  confirmed: { label: 'Confirmado', badgeClass: 'badge-success' },
  shipped: { label: 'Enviado', badgeClass: 'badge-info' },
  delivered: { label: 'Entregado', badgeClass: 'badge-success' },
  cancelled: { label: 'Cancelado', badgeClass: 'badge-error' },
};

const DEFAULT_STATUS = 'pending';
const UNKNOWN_BADGE_CLASS = 'badge-neutral';

/** Every status the backend enum accepts, in its declared order. */
export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'paid',
  'shipped',
  'delivered',
  'cancelled',
];

function readStatus(status) {
  return typeof status === 'string' ? status.trim().toLowerCase() : '';
}

export function orderStatusMeta(status) {
  const key = readStatus(status) || DEFAULT_STATUS;
  const meta = STATUS_META[key];

  if (meta) {
    return meta;
  }

  return { label: key, badgeClass: UNKNOWN_BADGE_CLASS };
}

export default orderStatusMeta;
