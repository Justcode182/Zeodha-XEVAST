# Zeodha-XEVAST
A Zerodha-inspired stock trading simulator built with React, Node.js, Express, and MongoDB. Users can browse a stock watchlist, place simulated buy and sell orders, and track holdings, positions, and portfolio profit and loss. The dashboard includes stock charts, order history, and JWT-based authentication.

[Open the guest demo](https://zerodha-clone-demo-20261130.singlepear3.chatgpt.site/login) to try the dashboard with sample stocks and virtual funds. No brokerage account is required.

## Run the local app

Install Node.js and npm, then run these commands in PowerShell from a fresh checkout. The start scripts use Windows command syntax.

```powershell
Set-Location zerodha-clone
npm ci
npm run install:all
Copy-Item frontend/.env.example frontend/.env
Copy-Item dashboard/.env.example dashboard/.env
npm start
```

Open [the local login page](http://localhost:3000/login) and sign in with the demo account shown on the page. The dashboard runs on port 3001 and the API runs on port 3002.

The server starts with in-memory sample data. To keep holdings, orders, and positions in MongoDB, copy `backend/.env.example` to `backend/.env`, set `USE_MONGO=true`, and provide your own `MONGO_URL`. Users and virtual balances reset on restart. Set a private `JWT_SECRET` to keep the signing key stable between restarts.

## Hosted demo source

The [guest demo](zerodha-demo-deploy/) uses a Cloudflare Worker and a D1 database. The live deployment's configuration and database contents are excluded. For a separate local build, create `zerodha-demo-deploy/.openai/hosting.json` containing `{"d1":"DB","r2":null}` before running the demo's build scripts.

See [the architecture guide](ARCHITECTURE.md) for the login flows and API routes in both versions.
