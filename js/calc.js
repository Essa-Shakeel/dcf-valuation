// DCF math. Money and shares are in millions (FCF, net debt, shares outstanding).
// Rates arrive as percents from the form and are converted to fractions here.

export const YEARS = 10;

const EMPTY = { flows: [], pvs: [], pvFcf: 0, pvTv: 0, ev: 0, equity: 0, perShare: 0, marginOfSafety: 0, tvShare: 0 };

/**
 * Value a company from free cash flow.
 * Years 1-5 grow at g1, years 6-10 at g2, then a Gordon terminal value at gT.
 * Returns valid:false with a warning when the discount rate does not exceed terminal growth.
 */
export function valueCompany(inp) {
  const fcf = Math.max(0, Number(inp.fcf) || 0);
  const g1 = (Number(inp.g1) || 0) / 100;
  const g2 = (Number(inp.g2) || 0) / 100;
  const gT = (Number(inp.gT) || 0) / 100;
  const r = (Number(inp.r) || 0) / 100;
  const shares = Math.max(0, Number(inp.shares) || 0);
  const netDebt = Number(inp.netDebt) || 0;
  const price = Math.max(0, Number(inp.price) || 0);

  if (r <= gT) {
    return { ...EMPTY, valid: false, warning: 'The discount rate must be above terminal growth, or the terminal value is undefined.' };
  }

  const flows = [];
  let f = fcf;
  for (let t = 1; t <= YEARS; t++) {
    f *= 1 + (t <= 5 ? g1 : g2);
    flows.push(f);
  }
  const pvs = flows.map((x, i) => x / (1 + r) ** (i + 1));
  const pvFcf = pvs.reduce((s, x) => s + x, 0);
  const tv = (flows[YEARS - 1] * (1 + gT)) / (r - gT);
  const pvTv = tv / (1 + r) ** YEARS;
  const ev = pvFcf + pvTv;
  const equity = ev - netDebt;
  const perShare = shares > 0 ? equity / shares : 0;

  return {
    valid: true,
    warning: '',
    flows,
    pvs,
    pvFcf,
    pvTv,
    ev,
    equity,
    perShare,
    price,
    marginOfSafety: perShare > 0 ? (perShare - price) / perShare : 0,
    tvShare: ev > 0 ? pvTv / ev : 0,
  };
}

/**
 * 5x5 grid of value per share. Rows: discount rate -1% to +1%. Columns: terminal growth -1% to +1%.
 * Cells are null where the rate pair is invalid.
 */
export function sensitivity(inp) {
  const steps = [-1, -0.5, 0, 0.5, 1];
  const r0 = Number(inp.r) || 0;
  const g0 = Number(inp.gT) || 0;
  const grid = steps.map((dr) =>
    steps.map((dg) => {
      const v = valueCompany({ ...inp, r: r0 + dr, gT: g0 + dg });
      return v.valid ? v.perShare : null;
    }));
  return { rates: steps.map((s) => r0 + s), growths: steps.map((s) => g0 + s), grid };
}
