import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import API_BASE_URL, { authHeaders } from "../utils/api";
import GeneralContext from "./GeneralContext";

const Positions = () => {
  const [allPositions, setAllPositions] = useState([]);
  const generalContext = useContext(GeneralContext);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/allPositions`, authHeaders())
      .then((res) => {
        setAllPositions(res.data);
      })
      .catch((err) => {
        console.error("Error fetching positions:", err);
      });
  }, []);

  const totalPnL = allPositions.reduce(
    (sum, s) => sum + (s.price * s.qty - s.avg * s.qty),
    0
  );

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h3 className="title" style={{ margin: 0 }}>
          Positions ({allPositions.length})
        </h3>
        {allPositions.length > 0 && (
          <span
            style={{
              fontSize: "0.85rem",
              color: totalPnL >= 0 ? "#00d09c" : "#eb5b3c",
              fontWeight: 600,
            }}
          >
            Day P&L:{" "}
            {totalPnL >= 0 ? "+" : ""}₹{Math.abs(totalPnL).toFixed(2)}
          </span>
        )}
      </div>

      {allPositions.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            color: "#7a8099",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>📊</div>
          <p>No open positions</p>
        </div>
      ) : (
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Instrument</th>
                <th>Qty.</th>
                <th>Avg. Cost</th>
                <th>LTP</th>
                <th>Cur. Val</th>
                <th>P&L</th>
                <th>Day Chg.</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {allPositions.map((stock, index) => {
                const curValue = stock.price * stock.qty;
                const pnl = curValue - stock.avg * stock.qty;
                const isProfit = pnl >= 0;

                return (
                  <tr key={index}>
                    <td>
                      <span
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          padding: "2px 8px",
                          borderRadius: "5px",
                          fontSize: "0.72rem",
                          fontWeight: 600,
                          color: "#c0c6d4",
                        }}
                      >
                        {stock.product}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: "#e8eaed" }}>
                      {stock.name}
                    </td>
                    <td>{stock.qty}</td>
                    <td>{stock.avg.toFixed(2)}</td>
                    <td>{stock.price.toFixed(2)}</td>
                    <td>₹{curValue.toFixed(2)}</td>
                    <td className={isProfit ? "profit" : "loss"}>
                      {isProfit ? "+" : ""}₹{pnl.toFixed(2)}
                    </td>
                    <td className={stock.isLoss ? "loss" : "profit"}>
                      {stock.day}
                    </td>
                    <td>
                      <button
                        onClick={() => generalContext.openSellWindow(stock.name)}
                        style={{
                          background: "rgba(235,91,60,0.1)",
                          border: "1px solid rgba(235,91,60,0.25)",
                          color: "#eb5b3c",
                          padding: "3px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          fontFamily: "inherit",
                          transition: "all 0.15s",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = "rgba(235,91,60,0.2)";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "rgba(235,91,60,0.1)";
                        }}
                      >
                        Exit
                      </button>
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

export default Positions;
