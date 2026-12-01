import assert from 'node:assert/strict';
import test from 'node:test';

import { pageWindow, rangeLabel } from './pagination.js';

test('rangeLabel describes the slice the page shows', () => {
  assert.equal(rangeLabel(1, 20, 57), '1–20 de 57');
  assert.equal(rangeLabel(3, 20, 57), '41–57 de 57');
  assert.equal(rangeLabel(1, 12, 5), '1–5 de 5');
});

test('rangeLabel handles an empty catalog and out-of-range pages', () => {
  assert.equal(rangeLabel(1, 20, 0), 'Sin resultados');
  assert.equal(rangeLabel(9, 20, 57), '41–57 de 57');
  assert.equal(rangeLabel(0, 20, 57), '1–20 de 57');
});

test('pageWindow keeps the first and last page and collapses the gaps', () => {
  assert.deepEqual(pageWindow(5, 12), [1, '…', 4, 5, 6, '…', 12]);
  assert.deepEqual(pageWindow(1, 12), [1, 2, '…', 12]);
  assert.deepEqual(pageWindow(12, 12), [1, '…', 11, 12]);
});

test('pageWindow covers every page when there are few of them', () => {
  assert.deepEqual(pageWindow(1, 3), [1, 2, 3]);
  assert.deepEqual(pageWindow(2, 4), [1, 2, 3, 4]);
  assert.deepEqual(pageWindow(1, 1), [1]);
  assert.deepEqual(pageWindow(1, 0), []);
});
