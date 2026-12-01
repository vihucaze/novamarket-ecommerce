import api from './api';
import { extractCategories, normalizeProduct, toProductPayload } from './productNormalizer';

export { normalizeProduct };

function extractList(data) {
  if (Array.isArray(data)) return data;
  return data?.products || data?.items || data?.data || data?.results || [];
}

function extractOne(data) {
  return data?.product || data?.data || data;
}

/**
 * `GET /products` answers `{ data, total, page, limit }`. The panel and the
 * catalog need `total` to paginate, so this keeps the envelope instead of
 * dropping it like a bare list would.
 */
function extractPage(data, fallback) {
  const products = extractList(data).map(normalizeProduct);
  const total = Number(data?.total);
  const page = Number(data?.page);
  const limit = Number(data?.limit);

  const safeTotal = Number.isFinite(total) ? total : products.length;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : fallback.limit;
  const safePage = Number.isFinite(page) && page > 0 ? page : fallback.page;

  return {
    products,
    total: safeTotal,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(safeTotal / safeLimit)),
  };
}

export const productService = {
  async listProducts({
    category = null,
    search = '',
    page = 1,
    limit = 20,
    orderBy = 'createdAt',
    orderDir = 'DESC',
  } = {}) {
    const params = { page, limit, order_by: orderBy, order_dir: orderDir };

    if (category && category !== 'todos') {
      params.category = category;
    }

    const term = typeof search === 'string' ? search.trim() : '';
    if (term) {
      params.search = term;
    }

    const response = await api.get('/products', { params });
    return extractPage(response.data, { page, limit });
  },

  async getCategories() {
    const response = await api.get('/products/categories');
    return extractCategories(response.data);
  },

  async getProductById(id) {
    const response = await api.get(`/products/${id}`);
    return normalizeProduct(extractOne(response.data));
  },

  async createProduct(product) {
    const response = await api.post('/products', toProductPayload(product));
    return normalizeProduct(extractOne(response.data));
  },

  async updateProduct(id, product) {
    const response = await api.put(`/products/${id}`, toProductPayload(product));
    return normalizeProduct(extractOne(response.data));
  },

  async deleteProduct(id) {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

export default productService;
