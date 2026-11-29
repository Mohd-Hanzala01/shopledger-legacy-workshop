# Repository Guidelines

## Stack

ShopLedger is a CommonJS Node.js application using Express 4 and body-parser. Its browser UI is plain HTML, CSS, and JavaScript. Application data is stored in `data/db.json`; there is no database service or frontend build system configured.

## Module Map

- `server.js` creates the Express app, serves `public/`, mounts routers, and provides the invoice page.
- `routes/` contains the products/coupons, orders, customers/settlements, and reporting/pricing API endpoints.
- `lib/` contains order, inventory, pricing, coupon, tax, ledger, invoice, date, report, and JSON-store logic.
- `config.js` holds the port, shop details, tax settings, inventory defaults, and coupon definitions.
- `public/` contains the browser app (`index.html`, `js/app.js`, `css/style.css`).
- `data/db.json` is the local data file. `docs/architecture.svg` diagrams the app.

## Commands

- `npm start` runs `node server.js`; the default port is 3000 and can be overridden with `PORT`.
- `npm test` currently prints “Error: no test specified” and exits with status 1. No test framework or test suite is configured.

## Change Rules

- Before changing behavior, write characterization tests that capture the existing behavior and the intended change.
- Change only the module that the ticket is about. Avoid unrelated edits and cross-module cleanup.
- Tests must never read from or write to `data/db.json`. Use isolated test data instead.
- Add no dependencies. Use the packages already declared in `package.json` and the Node.js standard library.
