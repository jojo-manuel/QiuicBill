const test = require('node:test');
const assert = require('node:assert/strict');
const { numberToIndianWords } = require('../utils/amountInWords');

test('converts 8100 to Indian words', () => {
  assert.equal(
    numberToIndianWords(8100),
    'Eight Thousand One Hundred Rupees only'
  );
});

test('converts 900 to Indian words', () => {
  assert.equal(numberToIndianWords(900), 'Nine Hundred Rupees only');
});

test('converts 125450 to Lakh format', () => {
  assert.equal(
    numberToIndianWords(125450),
    'One Lakh Twenty Five Thousand Four Hundred Fifty Rupees only'
  );
});

test('handles zero', () => {
  assert.equal(numberToIndianWords(0), 'Zero Rupees only');
});
