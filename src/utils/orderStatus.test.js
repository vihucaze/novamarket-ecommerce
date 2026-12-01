import test from 'node:test';
import assert from 'node:assert/strict';
import { ORDER_STATUSES, orderStatusMeta } from './orderStatus.js';

test('offers every status the backend enum accepts, in its order', () => {
  assert.deepEqual(ORDER_STATUSES, [
    'pending',
    'confirmed',
    'paid',
    'shipped',
    'delivered',
    'cancelled',
  ]);
});

test('maps pending to a warning badge labelled Pendiente', () => {
  assert.deepEqual(orderStatusMeta('pending'), {
    label: 'Pendiente',
    badgeClass: 'badge-warning',
  });
});

test('maps the remaining backend states to their labels', () => {
  assert.equal(orderStatusMeta('paid').label, 'Pagado');
  assert.equal(orderStatusMeta('shipped').label, 'Enviado');
  assert.equal(orderStatusMeta('delivered').label, 'Entregado');
  assert.equal(orderStatusMeta('cancelled').label, 'Cancelado');
  assert.equal(orderStatusMeta('cancelled').badgeClass, 'badge-error');
});

test('keeps the admin panel status working', () => {
  assert.equal(orderStatusMeta('confirmed').label, 'Confirmado');
});

test('reads the status case-insensitively and tolerates surrounding spaces', () => {
  assert.equal(orderStatusMeta('  PENDING  ').label, 'Pendiente');
  assert.equal(orderStatusMeta('Cancelled').label, 'Cancelado');
});

test('shows an unknown status verbatim instead of inventing one', () => {
  assert.deepEqual(orderStatusMeta('refunded'), {
    label: 'refunded',
    badgeClass: 'badge-neutral',
  });
});

test('falls back to pending when the response carries no status', () => {
  assert.equal(orderStatusMeta(undefined).label, 'Pendiente');
  assert.equal(orderStatusMeta('').label, 'Pendiente');
  assert.equal(orderStatusMeta(null).label, 'Pendiente');
});
