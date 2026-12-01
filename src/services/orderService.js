import api from './api';
import { normalizeOrder } from './orderNormalizer';

function extractList(data) {
  if (Array.isArray(data)) return data;
  return data?.orders || data?.items || data?.data || data?.results || [];
}

function extractOne(data) {
  return data?.order || data?.data || data;
}

/** `GET /orders` answers `{ data, total, page, limit }`; the panel paginates it. */
function extractPage(data, fallback) {
  const orders = extractList(data).map(normalizeOrder);
  const total = Number(data?.total);
  const page = Number(data?.page);
  const limit = Number(data?.limit);

  const safeTotal = Number.isFinite(total) ? total : orders.length;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : fallback.limit;
  const safePage = Number.isFinite(page) && page > 0 ? page : fallback.page;

  return {
    orders,
    total: safeTotal,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(safeTotal / safeLimit)),
  };
}

export const orderService = {
  async createOrder(payload) {
    const response = await api.post('/orders', payload);
    return normalizeOrder(extractOne(response.data));
  },

  async getMyOrders() {
    const response = await api.get('/orders/my');
    return extractList(response.data).map(normalizeOrder);
  },

  async listOrders({ page = 1, limit = 20, status = '' } = {}) {
    const params = { page, limit };
    if (status) params.status = status;

    const response = await api.get('/orders', { params });
    return extractPage(response.data, { page, limit });
  },

  async updateOrderStatus(orderId, status) {
    const response = await api.put(`/orders/${orderId}/status`, { status });
    return normalizeOrder(extractOne(response.data));
  },
};

export default orderService;
