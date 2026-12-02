# DCF Valuation

Discounted cash flow value per share with a sensitivity table you can actually read.

**Live demo: [essa-shakeel.github.io/dcf-valuation/](https://essa-shakeel.github.io/dcf-valuation/)**

[![DCF Valuation screenshot](assets/preview.png)](https://essa-shakeel.github.io/dcf-valuation/)

[![tests](https://github.com/Essa-Shakeel/dcf-valuation/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/dcf-valuation/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #53 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Investing.

## Features

- Ten-year free cash flow projection with separate growth rates for years 1 to 5 and 6 to 10
- Gordon growth terminal value and the share of total value that sits in it
- Enterprise value, equity value and value per share after net debt
- Margin of safety against the current share price
- 5 by 5 sensitivity grid for discount rate and terminal growth
- Warns when the discount rate is not above terminal growth

## How it works

Free cash flow grows at the stage one rate for years 1 to 5 and the stage two rate for years 6 to 10, then `TV = FCF10 x (1 + g) / (r - g)` is added at year 10. Each year is discounted at `(1 + r)^t`. Equity value is enterprise value less net debt, and value per share is equity divided by shares outstanding.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/dcf-valuation.git
cd dcf-valuation
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
