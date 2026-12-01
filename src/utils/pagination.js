/**
 * Page-window helpers shared by the catalog and the admin panel.
 * Kept pure so they can be unit tested with `node --test`.
 */

/** Text for the current slice, e.g. "21–40 de 57". */
export function rangeLabel(page, limit, total) {
  if (!total || total <= 0) return 'Sin resultados';

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = (safePage - 1) * limit + 1;
  const to = Math.min(safePage * limit, total);

  return `${from}–${to} de ${total}`;
}

/**
 * Page numbers to render with a gap marker where they are skipped:
 * `pageWindow(5, 12)` -> `[1, '…', 4, 5, 6, '…', 12]`
 */
export function pageWindow(page, totalPages, span = 1) {
  if (totalPages <= 0) return [];
  if (totalPages === 1) return [1];

  const current = Math.min(Math.max(1, page), totalPages);
  const visible = new Set([1, totalPages]);

  for (let candidate = current - span; candidate <= current + span; candidate += 1) {
    if (candidate >= 1 && candidate <= totalPages) {
      visible.add(candidate);
    }
  }

  const sorted = [...visible].sort((a, b) => a - b);
  const result = [];

  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) {
      result.push('…');
    }
    result.push(value);
  });

  return result;
}
