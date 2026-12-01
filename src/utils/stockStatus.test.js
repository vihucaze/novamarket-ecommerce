import assert from 'node:assert/strict';
import test from 'node:test';

import { stockStatusMeta } from './stockStatus.js';

test('maps every stock status the backend returns to a label and a badge', () => {
  assert.deepEqual(stockStatusMeta('SIN STOCK', 0), {
    label: 'Agotado',
    badgeClass: 'badge-error',
  });
  assert.deepEqual(stockStatusMeta('STOCK BAJO', 3), {
    label: 'Bajo',
    badgeClass: 'badge-warning',
  });
  assert.deepEqual(stockStatusMeta('NORMAL', 5), {
    label: 'Normal',
    badgeClass: 'badge-success',
  });
});

test('splits NORMAL into Alto above 15 units, keeping 15 as Normal', () => {
  assert.deepEqual(stockStatusMeta('NORMAL', 16), {
    label: 'Alto',
    badgeClass: 'bg-green-800',
  });
  assert.equal(stockStatusMeta('NORMAL', 15).label, 'Normal');
  assert.equal(stockStatusMeta('NORMAL', 100).label, 'Alto');
});

test('never calls a low-stock product Alto', () => {
  assert.equal(stockStatusMeta('STOCK BAJO', 99).label, 'Bajo');
  assert.equal(stockStatusMeta('SIN STOCK', 99).label, 'Agotado');
});

test('reads the status case-insensitively and tolerates surrounding spaces', () => {
  assert.equal(stockStatusMeta(' normal ', 2).label, 'Normal');
  assert.equal(stockStatusMeta('stock bajo', 2).badgeClass, 'badge-warning');
});

test('shows an unknown status verbatim instead of inventing one', () => {
  assert.deepEqual(stockStatusMeta('REPOCO'), {
    label: 'REPOCO',
    badgeClass: 'badge-ghost',
  });
  assert.equal(stockStatusMeta(undefined).label, 'Sin dato');
});
