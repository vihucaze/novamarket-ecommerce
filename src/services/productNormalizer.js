/**
 * Pure product payload normalization, kept free of Vite globals so it can be
 * unit tested with `node --test`.
 *
 * The backend serializes products with snake_case columns (`category_name`,
 * `image_url`, `is_active`), while the UI reads camelCase fields.
 */

const FALLBACK_IMAGE = 'https://picsum.photos/seed/novamarket/600/600';

export function readCategory(category) {
  if (category && typeof category === 'object') {
    return category.name || category.slug || '';
  }

  return category || '';
}

export function normalizeProduct(raw) {
  if (!raw) return raw;

  return {
    ...raw,
    _id: raw._id ?? raw.id,
    id: raw.id ?? raw._id,
    name: raw.name || raw.title || '',
    description: raw.description || '',
    price: Number(raw.price) || 0,
    stock: Number(raw.stock) || 0,
    category: readCategory(raw.category_name ?? raw.category),
    imageUrl: raw.imageUrl || raw.image_url || raw.image || FALLBACK_IMAGE,
    active: (raw.active ?? raw.is_active) !== false,
  };
}

/**
 * `GET /products/categories` answers exactly this envelope:
 * `{ status_code, status_description, categories: ['Accesorios', ...] }`,
 * where every category is a plain string taken from `products.category_name`.
 * Anything else is not part of the contract and is ignored.
 */
export function extractCategories(data) {
  const list = data?.categories;

  if (!Array.isArray(list)) return [];

  return list
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Out-of-stock products are hidden from the storefront. A product whose stock
 * is missing stays visible: hiding it on unknown data would be worse than
 * showing something that may already be sold out.
 */
export function isInStock(product) {
  const stock = Number(product?.stock);

  return !Number.isFinite(stock) || stock > 0;
}

export function toProductPayload(product) {
  return {
    name: product.name,
    description: product.description,
    price: Number(product.price),
    stock: Number(product.stock),
    category_name: readCategory(product.category) || undefined,
    imageUrl: product.imageUrl,
  };
}
