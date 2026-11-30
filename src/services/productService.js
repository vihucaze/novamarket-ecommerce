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

export const productService = {
  async getProducts(category) {
    const params = category && category !== 'todos' ? { category } : undefined;
    const response = await api.get('/products', { params });
    return extractList(response.data).map(normalizeProduct);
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
