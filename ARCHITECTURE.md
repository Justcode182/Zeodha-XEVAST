# Zerodha Clone Architecture

The workspace has two versions of the same React landing site and trading dashboard. `zerodha-clone` runs locally with Express. `zerodha-demo-deploy` is a separate deployment checkout that serves both React apps and a guest demo API from one public domain.

## Local Version

```mermaid
flowchart LR
  F["Frontend on localhost:3000"] -->|"Login or signup request"| A["Express API on localhost:3002"]
  F -->|"Browser redirect with JWT"| D["Dashboard on localhost:3001"]
  D -->|"API requests with Bearer token"| A
  A -->|"Holdings, positions, and orders"| M["MongoDB when configured"]
```

1. The root [`package.json`](zerodha-clone/package.json) starts the three services together. The [`Login.js`](zerodha-clone/frontend/src/landing_page/login/Login.js) and [`Signup.js`](zerodha-clone/frontend/src/landing_page/signup/Signup.js) forms call the Express API, which returns a JWT. The frontend redirects the browser to the dashboard with the token and user details in the URL.
2. Dashboard [`Home.js`](zerodha-clone/dashboard/src/components/Home.js) stores the session, clears the query string, and calls `GET /api/verify`. Dashboard components use [`utils/api.js`](zerodha-clone/dashboard/src/utils/api.js) to send the token as an `Authorization: Bearer` header.
3. [`backend/index.js`](zerodha-clone/backend/index.js) checks the JWT and handles data requests. With `MONGO_URL` configured, holdings, positions, and orders use MongoDB. Without it, those routes use memory. Local users, funds, and fund transactions always live in memory and reset when Express restarts.

## Public Demo

1. [`worker/index.ts`](zerodha-demo-deploy/worker/index.ts) serves the landing site at `/`, the dashboard at `/dashboard/`, and forwards API requests to [`worker/demo-api.ts`](zerodha-demo-deploy/worker/demo-api.ts). Both React apps use relative URLs on the same domain.
2. The [`DemoAccess.js`](zerodha-demo-deploy/frontend/src/landing_page/DemoAccess.js) page sends `POST /api/demo/session`. The API sets an `HttpOnly` session cookie, then the frontend redirects to `/dashboard/`. The browser sends the cookie automatically, and the dashboard checks it through `GET /api/verify`.
3. Cloudflare D1 stores each guest's session, orders, and virtual fund transactions in the tables defined in [`db/schema.ts`](zerodha-demo-deploy/db/schema.ts). Holdings and positions come from [`dashboard/src/data/data.js`](zerodha-demo-deploy/dashboard/src/data/data.js). The deployment uses its own database and sample data.

## Dashboard API

| Dashboard action | HTTP request |
| --- | --- |
| Check session | `GET /api/verify` |
| View holdings or positions | `GET /allHoldings` or `GET /allPositions` |
| View or place orders | `GET /allOrders` or `POST /newOrder` |
| View balance or move virtual funds | `GET /api/funds`, `POST /api/funds/add`, or `POST /api/funds/withdraw` |

