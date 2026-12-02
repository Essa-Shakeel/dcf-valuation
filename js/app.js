// UI wiring for DCF Valuation.
import { $, money, pct, num, kpis, table, readForm, onInput, ready } from './ui.js';
import { barChart } from './chart.js';
import { valueCompany, sensitivity } from './calc.js';

function render() {
  const inp = readForm($('#inputs'));
  const v = valueCompany(inp);
  const ok = v.valid;
  const na = 'n/a';

  kpis($('#kpis'), [
    { label: 'Value per share', value: ok ? money(v.perShare) : na, tone: 'main' },
    { label: 'Current price', value: money(inp.price) },
    { label: 'Margin of safety', value: ok ? pct(v.marginOfSafety, 1) : na, tone: !ok ? '' : v.marginOfSafety >= 0 ? 'good' : 'bad' },
    { label: 'Enterprise value ($M)', value: ok ? money(v.ev, 0) : na },
    { label: 'Share of value in terminal', value: ok ? pct(v.tvShare, 1) : na },
  ]);

  $('#verdict').textContent = !ok ? v.warning
    : v.marginOfSafety >= 0
      ? `At ${money(v.price)} the shares trade below the ${money(v.perShare)} this model gives. Margin of safety is ${pct(v.marginOfSafety, 1)}.`
      : `At ${money(v.price)} the shares trade above the ${money(v.perShare)} this model gives. The price is above what these inputs support.`;

  table($('#bridge'), ['Item', 'Amount'], ok ? [
    ['PV of free cash flow, years 1 to 10 ($M)', money(v.pvFcf, 1)],
    ['PV of terminal value ($M)', money(v.pvTv, 1)],
    ['Enterprise value ($M)', money(v.ev, 1)],
    ['Less net debt ($M)', money(0 - inp.netDebt, 1)],
    ['Equity value ($M)', money(v.equity, 1)],
    ['Shares outstanding (M)', num(inp.shares, 1)],
    ['Value per share', money(v.perShare)],
  ] : [], { num: [1], highlight: [6] });

  table($('#flows'), ['Year', 'Free cash flow ($M)', 'Present value ($M)'],
    v.flows.map((f, i) => [`Year ${i + 1}`, money(f, 1), money(v.pvs[i], 1)]), { num: [1, 2] });

  if (ok) {
    barChart($('#chart'), {
      labels: v.pvs.map((_, i) => `Year ${i + 1}`),
      series: [{ name: 'PV of free cash flow', data: v.pvs }],
      y: (x) => money(x, 0),
    });
  }

  const s = sensitivity(inp);
  table($('#sens'), ['Discount rate', ...s.growths.map((g) => `g ${pct(g / 100, 1)}`)],
    s.rates.map((r, i) => [pct(r / 100, 1), ...s.grid[i].map((x) => (x == null ? na : money(x)))]),
    { num: [1, 2, 3, 4, 5], highlight: [2] });
}

onInput($('#inputs'), render);
render();
ready();
