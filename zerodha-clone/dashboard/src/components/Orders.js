import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import API_BASE_URL, { authHeaders } from "../utils/api";

const TABS = ["All", "BUY", "SELL"];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchOrders = useCallback(() => {
    axios
      .get(`${API_BASE_URL}/allOrders`, authHeaders())
      .then((res) => {
        setOrders(res.data);
        setLastUpdated(new Date());
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching orders:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchOrders();
    // Auto-refresh every 15 seconds
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const filteredOrders =
    activeTab === "All"
      ? orders
      : orders.filter((o) => o.mode === activeTab);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "300px",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "3px solid rgba(255,255,255,0.06)",
            borderTop: "3px solid #5b8def",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders" style={{ textAlign: "center", paddingTop: "60px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "16px" }}>📋</div>
          <p style={{ color: "#7a8099", fontSize: "0.95rem", marginBottom: "20px" }}>
            You haven't placed any orders yet
          </p>
          <Link to={"/"} className="btn" style={{
            background: "#5b8def",
            color: "#fff",
            padding: "10px 24px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "0.85rem",
          }}>
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <h3 className="title" style={{ margin: 0 }}>
          Orders ({filteredOrders.length})
        </h3>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {lastUpdated && (
            <span style={{ fontSize: "0.72rem", color: "#5f6580" }}>
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchOrders}
            style={{
              background: "rgba(91,141,239,0.1)",
              border: "1px solid rgba(91,141,239,0.2)",
              color: "#5b8def",
              padding: "5px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.75rem",
              fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: "flex",
          gap: "6px",
          marginBottom: "16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          paddingBottom: "12px",
        }}
      >
        {TABS.map((tab) => {
          const count =
            tab === "All"
              ? orders.length
              : orders.filter((o) => o.mode === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background:
                  activeTab === tab
                    ? tab === "BUY"
                      ? "rgba(91,141,239,0.15)"
                      : tab === "SELL"
                      ? "rgba(235,91,60,0.15)"
                      : "rgba(255,255,255,0.08)"
                    : "none",
                border: `1px solid ${
                  activeTab === tab
                    ? tab === "BUY"
                      ? "rgba(91,141,239,0.35)"
                      : tab === "SELL"
                      ? "rgba(235,91,60,0.35)"
                      : "rgba(255,255,255,0.15)"
                    : "rgba(255,255,255,0.06)"
                }`,
                color:
                  activeTab === tab
                    ? tab === "BUY"
                      ? "#5b8def"
                      : tab === "SELL"
                      ? "#eb5b3c"
                      : "#e8eaed"
                    : "#7a8099",
                padding: "5px 14px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "0.78rem",
                fontWeight: activeTab === tab ? 700 : 500,
                fontFamily: "inherit",
                transition: "all 0.15s",
              }}
            >
              {tab}
              <span
                style={{
                  marginLeft: "6px",
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: "10px",
                  padding: "1px 6px",
                  fontSize: "0.68rem",
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#5f6580" }}>
          No {activeTab} orders found
        </div>
      ) : (
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Stock</th>
                <th>Mode</th>
                <th>Type</th>
                <th>Qty.</th>
                <th>Price</th>
                <th>Value</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {[...filteredOrders].reverse().map((order, index) => {
                const isBuy = order.mode === "BUY";
                const value = Number(order.price) * Number(order.qty);
                return (
                  <tr key={index}>
                    <td style={{ fontWeight: 600, color: "#e8eaed" }}>
                      {order.name}
                    </td>
                    <td>
                      <span
                        style={{
                          color: isBuy ? "#5b8def" : "#eb5b3c",
                          fontWeight: 700,
                          background: isBuy
                            ? "rgba(91,141,239,0.1)"
                            : "rgba(235,91,60,0.1)",
                          padding: "2px 8px",
                          borderRadius: "5px",
                          fontSize: "0.75rem",
                        }}
                      >
                        {order.mode}
                      </span>
                    </td>
                    <td style={{ color: "#9aa0b2", fontSize: "0.8rem" }}>
                      {order.type || "Limit"}
                    </td>
                    <td>{order.qty}</td>
                    <td>₹{Number(order.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td style={{ color: "#c0c6d4" }}>
                      ₹{value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span
                        style={{
                          background: "rgba(0,208,156,0.1)",
                          color: "#00d09c",
                          border: "1px solid rgba(0,208,156,0.2)",
                          padding: "2px 8px",
                          borderRadius: "5px",
                          fontSize: "0.72rem",
                          fontWeight: 600,
                        }}
                      >
                        Complete
                      </span>
                    </td>
                    <td style={{ color: "#5f6580", fontSize: "0.78rem" }}>
                      {order.timestamp
                        ? new Date(order.timestamp).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Now"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default Orders;
