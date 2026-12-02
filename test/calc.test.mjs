import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valueCompany, sensitivity } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const base = { fcf: 100, g1: 0, g2: 0, gT: 0, r: 10, shares: 1, netDebt: 0, price: 0 };

// Hand check: with no growth, 100 a year for 10 years is worth 100 x (1 - 1.1^-10) / 0.1 = 614.46,
// and the terminal value 100 / 0.1 = 1000 at year 10 is worth 1000 x 1.1^-10 = 385.54. Total 1000.
test('spec case: FCF 100, no growth, 10% discount, 0% terminal, 1 share, no debt -> 1000', () => {
  near(valueCompany(base).perShare, 1000);
});

// Hand check: terminal value = 100 x 1.05 / (0.10 - 0.05) = 2100 at year 10.
// PV = 614.46 + 2100 x 0.385543 = 614.46 + 809.64 = 1424.10.
test('terminal growth of 5% adds a Gordon tail: 1424.10', () => {
  near(valueCompany({ ...base, gT: 5 }).perShare, 1424.10);
});

// Hand check: EV 1000, equity = 1000 - 500 = 500, per share = 500 / 2 = 250.
test('net debt comes off enterprise value, then divide by shares', () => {
  const r = valueCompany({ ...base, netDebt: 500, shares: 2 });
  near(r.ev, 1000);
  near(r.equity, 500);
  near(r.perShare, 250);
});

// Hand check: years 1-5 grow 10% a year. Each of those flows is 100 x 1.1^t, so each is worth 100 today: 500 in total.
// From year 6 the flow is 100 x 1.1^5 = 161.051 and stays flat, so the tail (year 5 value 161.051 / 0.10 = 1610.51)
// is worth 1610.51 / 1.1^5 = 1000 today. Total 500 + 1000 = 1500.
test('stage-one growth of 10% then flat: 1500', () => {
  near(valueCompany({ ...base, g1: 10 }).perShare, 1500);
});

// Hand check: with FCF 100 at 9% and -1% terminal growth, the corner of the grid:
// annuity 100 x (1 - 1.09^-10) / 0.09 = 641.77, terminal 100 x 0.99 / 0.10 = 990, PV 990 x 0.422411 = 418.19. Total 1059.95.
test('sensitivity corner (9% discount, -1% terminal) is 1059.95 and centre equals base value', () => {
  const inp = { ...base, r: 10, gT: 0 };
  const s = sensitivity(inp);
  near(s.grid[0][0], 1059.95);
  assert.deepEqual(s.rates, [9, 9.5, 10, 10.5, 11]);
  assert.equal(s.grid[2][2], valueCompany(inp).perShare);
});

test('edge cases: zero cash flow gives zero value; discount at or below terminal growth is flagged', () => {
  const zero = valueCompany({ ...base, fcf: 0, netDebt: 0 });
  assert.equal(zero.perShare, 0);
  assert.equal(zero.tvShare, 0);
  const bad = valueCompany({ ...base, r: 2, gT: 2 });
  assert.equal(bad.valid, false);
  assert.ok(bad.warning.length > 0);
  // Lowest discount (r - 1) against highest terminal growth (g + 1) is invalid when r = gT.
  assert.equal(sensitivity({ ...base, r: 2, gT: 2 }).grid[0][4], null);
});
