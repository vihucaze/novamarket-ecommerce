import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeOrder } from './orderNormalizer.js';

// Shape actually returned by `GET /api/orders` on the backend branch that
// implements orders (snake_case columns straight from the TypeORM entity).
const backendOrder = {
  id: 9,
  user_id: 7,
  status: 'pending',
  total: 140,
  client_full_name: 'Mauro Laime',
  city: 'Azul',
  street: 'Azul 23',
  created_at: '2026-11-30T22:17:10.860Z',
  updated_at: '2026-11-30T22:17:10.860Z',
  items: [
    { id: 14, product_id: 4, quantity: 1, unit_price: 100, subtotal: 100 },
    { id: 13, product_id: 3, quantity: 1, unit_price: 40, subtotal: 40 },
  ],
};

test('maps the backend order shape into the fields the admin table renders', () => {
  const order = normalizeOrder(backendOrder);

  assert.equal(order._id, 9);
  assert.equal(order.totalAmount, 140);
  assert.equal(order.status, 'pending');
  assert.equal(order.createdAt, '2026-11-30T22:17:10.860Z');
  assert.deepEqual(order.shippingAddress, {
    fullName: 'Mauro Laime',
    city: 'Azul',
    street: 'Azul 23',
  });
});

test('keeps an already normalized camelCase order untouched', () => {
  const order = normalizeOrder({
    _id: 'abc123',
    totalAmount: 250.5,
    status: 'confirmed',
    createdAt: '2026-01-02T03:04:05.000Z',
    shippingAddress: { fullName: 'Ana', city: 'Tandil', phone: '555-1234' },
  });

  assert.equal(order._id, 'abc123');
  assert.equal(order.totalAmount, 250.5);
  assert.equal(order.status, 'confirmed');
  assert.equal(order.createdAt, '2026-01-02T03:04:05.000Z');
  assert.deepEqual(order.shippingAddress, {
    fullName: 'Ana',
    city: 'Tandil',
    phone: '555-1234',
  });
});

test('defaults the status and total when the payload omits them', () => {
  const order = normalizeOrder({ id: 1 });

  assert.equal(order.status, 'pending');
  assert.equal(order.totalAmount, 0);
  assert.equal(order.shippingAddress, undefined);
});

test('returns falsy payloads unchanged', () => {
  assert.equal(normalizeOrder(null), null);
  assert.equal(normalizeOrder(undefined), undefined);
});
