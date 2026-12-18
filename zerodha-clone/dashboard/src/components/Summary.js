import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import API_BASE_URL, { authHeaders, getUser } from "../utils/api";

const Summary = () => {
  const user = getUser();
  const [holdings, setHoldings] = useState([]);
  const [funds, setFunds] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/allHoldings`, authHeaders())
      .then((res) => setHoldings(res.data))
      .catch((err) => console.error("Holdings error:", err));

    axios
      .get(`${API_BASE_URL}/api/funds`, authHeaders())
      .then((res) => setFunds(res.data.funds))
      .catch((err) => console.error("Funds error:", err));

    axios
      .get(`${API_BASE_URL}/allOrders`, authHeaders())
      .then((res) => setOrders(res.data))
      .catch((err) => console.error("Orders error:", err));
  }, []);

  const totalInvestment = holdings.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const currentValue = holdings.reduce((sum, s) => sum + s.price * s.qty, 0);
  const pnl = currentValue - totalInvestment;
  const pnlPercent = totalInvestment > 0 ? (pnl / totalInvestment) * 100 : 0;

  const todayOrders = orders.filter((o) => {
    if (!o.timestamp) return true;
    const d = new Date(o.timestamp);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  });

  const formatValue = (val) => {
    if (val >= 100000) return "₹" + (val / 100000).toFixed(2) + "L";
    if (val >= 1000) return "₹" + (val / 1000).toFixed(2) + "k";
    return "₹" + val.toFixed(2);
  };

  const currentTime = new Date();
  const greeting =
    currentTime.getHours() < 12
      ? "Good Morning"
      : currentTime.getHours() < 17
      ? "Good Afternoon"
      : "Good Evening";

  const cardStyle = {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "20px",
  };

  const labelStyle = {
    fontSize: "0.72rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    fontWeight: 600,
    marginBottom: "8px",
  };

  const valueStyle = {
    fontSize: "1.5rem",
    color: "var(--text-primary)",
    fontWeight: 500,
  };

  return (
    <>
      {/* Greeting */}
      <div className="username">
        <h6>
          {greeting}, {user ? user.name : "User"}! 👋
        </h6>
        <hr className="divider" />
      </div>

      {/* Quick Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        {/* Total Investment */}
        <div style={cardStyle}>
          <p style={labelStyle}>Total Investment</p>
          <h3 style={valueStyle}>{formatValue(totalInvestment)}</h3>
        </div>

        {/* Current Value */}
        <div style={cardStyle}>
          <p style={labelStyle}>Current Value</p>
          <h3 style={valueStyle}>{formatValue(currentValue)}</h3>
        </div>

        {/* P&L */}
        <div
          style={{
            background:
              pnl >= 0
                ? "linear-gradient(135deg, rgba(0,208,156,0.08), rgba(0,208,156,0.02))"
                : "linear-gradient(135deg, rgba(235,91,60,0.08), rgba(235,91,60,0.02))",
            border: `1px solid ${
              pnl >= 0 ? "rgba(0,208,156,0.15)" : "rgba(235,91,60,0.15)"
            }`,
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <p style={labelStyle}>Total P&L</p>
          <h3
            style={{
              fontSize: "1.5rem",
              color: pnl >= 0 ? "var(--profit)" : "var(--loss)",
              fontWeight: 600,
            }}
          >
            {pnl >= 0 ? "+" : ""}₹{Math.abs(pnl).toFixed(2)}
            <span style={{ fontSize: "0.82rem", marginLeft: "8px", fontWeight: 500 }}>
              ({pnlPercent >= 0 ? "+" : ""}
              {pnlPercent.toFixed(2)}%)
            </span>
          </h3>
        </div>
      </div>

      {/* Additional Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        {/* Available Funds */}
        <div style={cardStyle}>
          <p style={labelStyle}>Available Funds</p>
          <h3 style={valueStyle}>
            {funds ? formatValue(funds.availableCash) : "—"}
          </h3>
          <p style={{ fontSize: "0.75rem", color: "#5f6580", marginTop: "6px" }}>
            Used: {funds ? formatValue(funds.usedMargin) : "—"}
          </p>
        </div>

        {/* Holdings Count */}
        <div
          style={{ ...cardStyle, cursor: "pointer" }}
          onClick={() => (window.location.href = "/holdings")}
        >
          <p style={labelStyle}>Holdings</p>
          <h3 style={valueStyle}>{holdings.length} Stocks</h3>
          <p
            style={{
              fontSize: "0.75rem",
              color: pnl >= 0 ? "#00d09c" : "#eb5b3c",
              marginTop: "6px",
            }}
          >
            {pnl >= 0 ? "↑" : "↓"} {formatValue(Math.abs(pnl))} overall
          </p>
        </div>

        {/* Today's Orders */}
        <div
          style={{ ...cardStyle, cursor: "pointer" }}
          onClick={() => (window.location.href = "/orders")}
        >
          <p style={labelStyle}>Today's Orders</p>
          <h3 style={valueStyle}>{todayOrders.length}</h3>
          <p style={{ fontSize: "0.75rem", color: "#5f6580", marginTop: "6px" }}>
            {orders.filter((o) => o.mode === "BUY").length} buy ·{" "}
            {orders.filter((o) => o.mode === "SELL").length} sell
          </p>
        </div>
      </div>

      {/* Equity Section (from real funds) */}
      <div className="section">
        <span>
          <p>Equity</p>
        </span>
        <div className="data">
          <div className="first">
            <h3>{funds ? formatValue(funds.availableMargin) : "—"}</h3>
            <p>Margin available</p>
          </div>
          <hr />
          <div className="second">
            <p>
              Margins used{" "}
              <span>{funds ? formatValue(funds.usedMargin) : "—"}</span>
            </p>
            <p>
              Opening balance{" "}
              <span>{funds ? formatValue(funds.openingBalance) : "—"}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      {/* Holdings Section */}
      <div className="section">
        <span>
          <p>Holdings ({holdings.length})</p>
        </span>
        <div className="data">
          <div className="first">
            <h3 className={pnl >= 0 ? "profit" : "loss"}>
              {formatValue(Math.abs(pnl))}{" "}
              <small>
                {pnl >= 0 ? "+" : "-"}
                {Math.abs(pnlPercent).toFixed(2)}%
              </small>
            </h3>
            <p>P&L</p>
          </div>
          <hr />
          <div className="second">
            <p>
              Current Value <span>{formatValue(currentValue)}</span>
            </p>
            <p>
              Investment <span>{formatValue(totalInvestment)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      {/* Recent Orders Preview */}
      {orders.length > 0 && (
        <div className="section">
          <span>
            <p>Recent Orders</p>
          </span>
          <div style={{ marginTop: "8px" }}>
            {[...orders]
              .reverse()
              .slice(0, 3)
              .map((order, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span
                      style={{
                        background:
                          order.mode === "BUY"
                            ? "rgba(91,141,239,0.15)"
                            : "rgba(235,91,60,0.15)",
                        color: order.mode === "BUY" ? "#5b8def" : "#eb5b3c",
                        padding: "2px 8px",
                        borderRadius: "5px",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      {order.mode}
                    </span>
                    <span style={{ color: "#e8eaed", fontWeight: 600, fontSize: "0.85rem" }}>
                      {order.name}
                    </span>
                    <span style={{ color: "#7a8099", fontSize: "0.78rem" }}>
                      {order.qty} qty
                    </span>
                  </div>
                  <span style={{ color: "#c0c6d4", fontSize: "0.85rem" }}>
                    ₹{Number(order.price).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            <Link
              to="/orders"
              style={{
                display: "block",
                textAlign: "center",
                color: "#5b8def",
                fontSize: "0.78rem",
                fontWeight: 600,
                marginTop: "12px",
                textDecoration: "none",
              }}
            >
              View all orders →
            </Link>
          </div>
          <hr className="divider" />
        </div>
      )}
    </>
  );
};

export default Summary;
