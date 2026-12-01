import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extractCategories,
  isInStock,
  normalizeProduct,
  toProductPayload,
} from './productNormalizer.js';

// Shape actually returned by `GET /api/products` on the backend branch that
// implements products (`buildProductResponse` in product.service.js).
const backendProduct = {
  id: 4,
  code: 'P-004',
  name: 'Teclado Mecánico',
  description: 'Switches azules',
  price: 100,
  image_url: 'https://example.com/teclado.jpg',
  stock: 12,
  stock_status: 'in_stock',
  public: true,
  category_name: 'Periféricos',
  is_active: true,
  createdAt: '2026-11-20T10:00:00.000Z',
  updatedAt: '2026-11-20T10:00:00.000Z',
};

test('reads the category name the backend actually sends', () => {
  const product = normalizeProduct(backendProduct);

  assert.equal(product._id, 4);
  assert.equal(product.category, 'Periféricos');
  assert.equal(product.imageUrl, 'https://example.com/teclado.jpg');
  assert.equal(product.active, true);
  assert.equal(product.price, 100);
});

test('maps an inactive backend product to active: false', () => {
  assert.equal(normalizeProduct({ ...backendProduct, is_active: false }).active, false);
});

test('keeps a camelCase product untouched', () => {
  const product = normalizeProduct({
    _id: 'abc',
    name: 'Mouse',
    category: 'Accesorios',
    imageUrl: 'https://example.com/mouse.jpg',
    price: 40,
    stock: 3,
    active: false,
  });

  assert.equal(product._id, 'abc');
  assert.equal(product.category, 'Accesorios');
  assert.equal(product.imageUrl, 'https://example.com/mouse.jpg');
  assert.equal(product.active, false);
});

test('reads a category object from the legacy shape', () => {
  assert.equal(normalizeProduct({ id: 1, category: { name: 'Gadgets' } }).category, 'Gadgets');
});

test('extracts the categories envelope the backend returns', () => {
  const data = {
    status_code: 200,
    status_description: 'Categorías obtenidas correctamente.',
    categories: ['Accesorios', 'Gadgets', 'Periféricos'],
  };

  assert.deepEqual(extractCategories(data), ['Accesorios', 'Gadgets', 'Periféricos']);
});

test('reads only the string array the endpoint documents', () => {
  assert.deepEqual(
    extractCategories({
      status_code: 200,
      status_description: 'Categorías obtenidas correctamente.',
      categories: ['Accesorios', ' Gadgets ', '', null, { name: 'Inventado' }],
    }),
    ['Accesorios', 'Gadgets']
  );

  assert.deepEqual(extractCategories({ categories: [] }), []);
  assert.deepEqual(extractCategories(null), []);
  assert.deepEqual(extractCategories(['Accesorios']), []);
});

test('sends category_name, the only category field the backend accepts', () => {
  const payload = toProductPayload({
    name: 'Teclado',
    description: 'Switches azules',
    price: '100',
    stock: '5',
    category: 'Periféricos',
    imageUrl: 'https://example.com/teclado.jpg',
  });

  assert.equal(payload.category_name, 'Periféricos');
  assert.equal(payload.category, undefined);
  assert.equal(payload.price, 100);
  assert.equal(payload.stock, 5);
});

test('isInStock hides only products known to have no stock', () => {
  assert.equal(isInStock({ stock: 0 }), false);
  assert.equal(isInStock({ stock: '0' }), false);
  assert.equal(isInStock({ stock: 1 }), true);
  assert.equal(isInStock({ stock: '12' }), true);
  assert.equal(isInStock({}), true);
  assert.equal(isInStock(null), true);
});
