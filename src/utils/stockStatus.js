/**
 * Presentation metadata for `stock_status`, the value the backend computes and
 * returns with every product (`SIN STOCK`, `STOCK BAJO`, `NORMAL`).
 *
 * The rule lives in the backend (`LOW_STOCK_MAXIMUM`), so the panel renders the
 * value it receives instead of re-deriving its own thresholds.
 */

const STOCK_META = {
  'SIN STOCK': { label: 'Agotado', badgeClass: 'badge-error' },
  'STOCK BAJO': { label: 'Bajo', badgeClass: 'badge-warning' },
  NORMAL: { label: 'Normal', badgeClass: 'badge-success' },
};

// Presentation-only tier: the backend keeps reporting `NORMAL` for any stock
// above its low-stock maximum, so "Alto" is a visual split, not an API state.
const HIGH_STOCK_MINIMUM = 15;
const HIGH_STOCK_META = { label: 'Alto', badgeClass: 'bg-green-800' };

const UNKNOWN_BADGE_CLASS = 'badge-ghost';

function readStatus(status) {
  return typeof status === 'string' ? status.trim().toUpperCase() : '';
}

export function stockStatusMeta(status, stock) {
  const key = readStatus(status);
  const meta = STOCK_META[key];

  if (!meta) {
    return { label: key || 'Sin dato', badgeClass: UNKNOWN_BADGE_CLASS };
  }

  if (key === 'NORMAL' && Number(stock) > HIGH_STOCK_MINIMUM) {
    return HIGH_STOCK_META;
  }

  return meta;
}
