'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

function makeOrder(items, coupon) {
  return {
    id: 1,
    items: items,
    coupon: coupon || '',
    total: 0
  };
}

test('invoice figures match the order calculation including HSN and coupon allocation', function () {
  var items = [
    { id: 1, name: 'Rice', hsn: '1006', price: 1000, qty: 1 },
    { id: 2, name: 'Tea', hsn: '0902', price: 1000, qty: 1 }
  ];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var printed = invoice.computeInvoiceFigures(makeOrder(items, 'SAVE10'));

  assert.deepEqual(
    { subtotal: printed.subtotal, discount: printed.discount, tax: printed.tax, total: printed.total },
    { subtotal: billed.subtotal, discount: billed.discount, tax: billed.tax, total: billed.total }
  );
  assert.deepEqual(printed.rows.map(function (row) {
    return { gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), billed.lines.map(function (line) {
    return { gstPercent: line.gstPercent, lineTax: line.tax };
  }));
});

test('invoice uses the order HSN slabs for tax rates', function () {
  var items = [
    { id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 1 },
    { id: 2, name: 'Tea', hsn: '0902', price: 100, qty: 1 }
  ];

  var billed = pricing.computeTotals(items, '');
  var printed = invoice.computeInvoiceFigures(makeOrder(items, ''));

  assert.equal(billed.subtotal, 200);
  assert.equal(billed.tax, 23);
  assert.equal(billed.total, 223);
  assert.equal(printed.subtotal, 200);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.total, billed.total);
  assert.deepEqual(printed.rows.map(function (row) { return row.gstPercent; }), [5, 18]);
});

test('invoice uses the same coupon allocation and tax basis as order pricing', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 1000, qty: 1 }];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var printed = invoice.computeInvoiceFigures(makeOrder(items, 'SAVE10'));

  assert.deepEqual(
    { discount: billed.discount, tax: billed.tax, total: billed.total },
    { discount: 100, tax: 45, total: 945 }
  );
  assert.deepEqual(
    { discount: printed.discount, tax: printed.tax, total: printed.total },
    { discount: billed.discount, tax: billed.tax, total: billed.total }
  );
});

test('invoice applies the configured maximum coupon discount', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 3000, qty: 1 }];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var printed = invoice.computeInvoiceFigures(makeOrder(items, 'SAVE10'));

  assert.equal(billed.discount, 150);
  assert.equal(printed.discount, billed.discount);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.total, billed.total);
});

test('invoice uses the same decimal GST rate handling as order pricing', function () {
  var items = [{ id: 1, name: 'Item', price: 100, qty: 1, gstRate: 0.05 }];
  var billed = pricing.computeTotals(items, '');
  var printed = invoice.computeInvoiceFigures(makeOrder(items, ''));

  assert.equal(billed.tax, 5);
  assert.equal(printed.rows[0].gstPercent, 5);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.total, billed.total);
});
