/**
 * Pure order payload normalization, kept free of Vite globals so it can be
 * unit tested with `node --test`.
 *
 * The backend serializes the TypeORM entity as-is (snake_case columns such as
 * `client_full_name`, `created_at`, `total`), while the UI reads camelCase
 * fields. Normalizing here keeps every screen independent of the wire format.
 */

const SHIPPING_FIELDS = [
  ['fullName', 'client_full_name'],
  ['city', 'city'],
  ['street', 'street'],
  ['phone', 'phone'],
  ['dni', 'dni'],
  ['zipCode', 'zip_code'],
  ['notes', 'notes'],
];

function normalizeShippingAddress(raw) {
  const nested = raw.shippingAddress;

  const shippingAddress = {};
  let hasValue = false;

  for (const [camelKey, snakeKey] of SHIPPING_FIELDS) {
    const value = nested?.[camelKey] ?? raw[snakeKey];

    if (value !== undefined && value !== null && value !== '') {
      shippingAddress[camelKey] = value;
      hasValue = true;
    }
  }

  return hasValue ? shippingAddress : undefined;
}

export function normalizeOrder(raw) {
  if (!raw) return raw;

  return {
    ...raw,
    _id: raw._id ?? raw.id,
    id: raw.id ?? raw._id,
    totalAmount: Number(raw.totalAmount ?? raw.total ?? 0),
    status: raw.status || 'pending',
    createdAt: raw.createdAt || raw.created_at,
    shippingAddress: normalizeShippingAddress(raw),
  };
}

export default normalizeOrder;
