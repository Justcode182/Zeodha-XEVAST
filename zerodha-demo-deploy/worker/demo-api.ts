import { holdings, positions, watchlist } from "../dashboard/src/data/data";

const sessionSeconds = 7 * 24 * 60 * 60;
const openingBalance = 404310;
const apiPaths = new Set(["/allHoldings", "/allPositions", "/allOrders", "/newOrder"]);
const sampleSymbols = new Set(watchlist.map((stock) => stock.name));
const user = { username: "GUEST", name: "Demo Guest" };

export function isDemoApi(path: string) {
  return path.startsWith("/api/") || apiPaths.has(path);
}

function json(data: unknown, status = 200, cookie?: string) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json(data, { status, headers });
}

async function digest(token: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function toPaise(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > 1000000) return 0;
  const paise = Math.round(value * 100);
  return Math.abs(value * 100 - paise) < 1e-6 ? paise : 0;
}

async function getFunds(db: D1Database, sessionId: string) {
  const totals = await db.prepare(
    "SELECT COALESCE(SUM(amount_paise), 0) AS net, COALESCE(SUM(MAX(0, amount_paise)), 0) AS deposits FROM demo_transactions WHERE session_id = ?",
  ).bind(sessionId).first<{ net: number; deposits: number }>();
  const cash = (openingBalance + (totals?.net ?? 0)) / 100;
  return {
    availableMargin: cash,
    usedMargin: 3757.30,
    availableCash: cash,
    openingBalance: openingBalance / 100,
    payin: 4064 + (totals?.deposits ?? 0) / 100,
    span: 0,
    deliveryMargin: 0,
    exposure: 0,
    optionsPremium: 0,
    collateralLiquid: 0,
    collateralEquity: 0,
    totalCollateral: 0,
  };
}

export async function demoApi(request: Request, db: D1Database | undefined, url: URL) {
  const { method } = request;
  const path = url.pathname;
  if (!db) return json({ error: "The demo database is unavailable." }, 503);
  if (method !== "GET" && request.headers.get("Origin") !== url.origin) {
    return json({ error: "Invalid request origin." }, 403);
  }

  const secure = url.protocol === "https:";
  const cookieName = secure ? "__Host-zerodha_demo" : "zerodha_demo";
  const cookie = (value: string, maxAge: number) =>
    cookieName + "=" + value + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + maxAge + (secure ? "; Secure" : "");
  const token = request.headers.get("Cookie")?.split(/;\s*/).find((part) => part.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  const now = Date.now();

  try {
    const sessionId = token && /^[a-f0-9-]{73}$/.test(token) ? await digest(token) : null;
    const session = sessionId && await db.prepare("SELECT id FROM demo_sessions WHERE id = ? AND expires_at > ?")
      .bind(sessionId, now).first<{ id: string }>();

    if (path === "/api/demo/session" && method === "POST") {
      if (session) return json({ user });
      const newToken = crypto.randomUUID() + "-" + crypto.randomUUID();
      await db.batch([
        db.prepare("DELETE FROM demo_sessions WHERE id IN (SELECT id FROM demo_sessions WHERE expires_at <= ? LIMIT 20)").bind(now),
        db.prepare("INSERT INTO demo_sessions (id, expires_at) VALUES (?, ?)").bind(await digest(newToken), now + sessionSeconds * 1000),
      ]);
      return json({ user }, 201, cookie(newToken, sessionSeconds));
    }
    if (path === "/api/demo/session" && method === "DELETE") {
      if (session) await db.prepare("DELETE FROM demo_sessions WHERE id = ?").bind(session.id).run();
      return json({ ok: true }, 200, cookie("", 0));
    }

    if (!session) return json({ error: "Start a demo session first." }, 401);
    const id = session.id;
    if (method === "GET") {
      switch (path) {
        case "/api/verify": return json({ valid: true, user });
        case "/allHoldings": return json(holdings);
        case "/allPositions": return json(positions);
        case "/allOrders": {
          const { results } = await db.prepare(
            "SELECT id AS _id, name, qty, price_paise / 100.0 AS price, mode, timestamp FROM demo_orders WHERE session_id = ? ORDER BY timestamp DESC, rowid DESC LIMIT 500",
          ).bind(id).all();
          return json(results);
        }
        case "/api/funds": {
          const { results } = await db.prepare(
            "SELECT id, CASE WHEN amount_paise > 0 THEN 'DEPOSIT' ELSE 'WITHDRAWAL' END AS type, ABS(amount_paise) / 100.0 AS amount, timestamp FROM demo_transactions WHERE session_id = ? ORDER BY timestamp DESC, rowid DESC LIMIT 20",
          ).bind(id).all();
          return json({ funds: await getFunds(db, id), transactions: results });
        }
      }
    }

    if (method === "POST" && ["/newOrder", "/api/funds/add", "/api/funds/withdraw"].includes(path)) {
      const body = await request.json<Record<string, unknown>>().catch(() => null);
      if (!body || typeof body !== "object") return json({ error: "Invalid request body." }, 400);
      const timestamp = new Date().toISOString();

      if (path === "/newOrder") {
        const { name, qty, mode, price } = body;
        const pricePaise = toPaise(price);
        if (typeof name !== "string" || !sampleSymbols.has(name) || typeof qty !== "number" ||
          !Number.isSafeInteger(qty) || qty < 1 || qty > 1000000 || !pricePaise || (mode !== "BUY" && mode !== "SELL")) {
          return json({ error: "Invalid simulated order." }, 400);
        }
        const orderId = crypto.randomUUID();
        await db.prepare("INSERT INTO demo_orders (id, session_id, name, qty, price_paise, mode, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .bind(orderId, id, name, qty, pricePaise, mode, timestamp).run();
        return json({ message: "Simulated order saved.", order: { _id: orderId, name, qty, price, mode, timestamp } }, 201);
      }

      const amount = toPaise(body.amount);
      if (!amount) return json({ error: "Enter a valid amount up to INR 10,00,000." }, 400);
      const change = path === "/api/funds/add" ? amount : -amount;
      const txn = await db.prepare(
        "INSERT INTO demo_transactions (id, session_id, amount_paise, timestamp) SELECT ?, ?, ?, ? WHERE ? + ? + COALESCE((SELECT SUM(amount_paise) FROM demo_transactions WHERE session_id = ?), 0) >= 0",
      ).bind(crypto.randomUUID(), id, change, timestamp, openingBalance, change, id).run();
      if (!txn.meta.changes) return json({ error: "Insufficient demo funds." }, 400);
      return json({ message: change > 0 ? "Demo funds added." : "Demo funds withdrawn.", funds: await getFunds(db, id) });
    }

    return json({ error: "Unknown demo endpoint." }, 404);
  } catch (error) {
    console.error("Demo request failed", path, error);
    return json({ error: "The demo is temporarily unavailable." }, 500);
  }
}
