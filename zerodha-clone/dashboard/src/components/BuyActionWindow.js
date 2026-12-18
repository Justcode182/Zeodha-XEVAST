import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import GeneralContext from "./GeneralContext";
import API_BASE_URL, { authHeaders } from "../utils/api";
import { watchlist } from "../data/data";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ uid, mode }) => {
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(0.0);
  const [orderType, setOrderType] = useState("Market");
  const [productType, setProductType] = useState("CNC");
  const [orderStatus, setOrderStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const generalContext = useContext(GeneralContext);

  // Auto-populate the stock price from watchlist data
  useEffect(() => {
    const stock = watchlist.find(
      (s) => s.name.toUpperCase() === uid?.toUpperCase()
    );
    if (stock) {
      setStockPrice(stock.price);
    }
  }, [uid]);

  const isBuy = mode !== "SELL";
  const accentColor = isBuy ? "#5b8def" : "#eb5b3c";
  const marginRequired = (stockPrice * stockQuantity * 0.2).toFixed(2);

  const handleExecuteClick = () => {
    if (!stockQuantity || stockQuantity <= 0) {
      setOrderStatus("Please enter a valid quantity.");
      return;
    }
    setIsLoading(true);
    setOrderStatus("");

    axios
      .post(
        `${API_BASE_URL}/newOrder`,
        {
          name: uid,
          qty: stockQuantity,
          price: stockPrice,
          mode: isBuy ? "BUY" : "SELL",
        },
        authHeaders()
      )
      .then(() => {
        setOrderStatus(
          `${isBuy ? "Buy" : "Sell"} order placed successfully!`
        );
        setIsLoading(false);
        setTimeout(() => {
          generalContext.closeBuyWindow();
        }, 1200);
      })
      .catch((err) => {
        setOrderStatus("Failed to place order. Try again.");
        setIsLoading(false);
        console.error("Order error:", err);
      });
  };

  const handleCancelClick = () => {
    generalContext.closeBuyWindow();
  };

  return (
    <div className="buy-action-overlay" onClick={handleCancelClick}>
      <div
        className="container"
        id="buy-window"
        onClick={(e) => e.stopPropagation()}
        style={{ borderTop: `3px solid ${accentColor}` }}
      >
        {/* Header */}
        <div className="buy-window-header">
          <div>
            <span className="stock-label">{uid}</span>
            <span
              className={`mode-badge ${isBuy ? "mode-buy" : "mode-sell"}`}
            >
              {isBuy ? "BUY" : "SELL"}
            </span>
          </div>
          <button className="close-btn" onClick={handleCancelClick}>
            ✕
          </button>
        </div>

        {/* Order Type Tabs */}
        <div className="order-type-tabs">
          {["Market", "Limit", "SL"].map((type) => (
            <button
              key={type}
              className={`order-tab ${orderType === type ? "active" : ""}`}
              onClick={() => {
                setOrderType(type);
                if (type === "Market") {
                  const stock = watchlist.find(
                    (s) => s.name.toUpperCase() === uid?.toUpperCase()
                  );
                  if (stock) setStockPrice(stock.price);
                }
              }}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Product Type */}
        <div className="product-tabs">
          {["CNC", "MIS", "NRML"].map((p) => (
            <button
              key={p}
              className={`product-tab ${productType === p ? "active" : ""}`}
              onClick={() => setProductType(p)}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="regular-order">
          <div className="inputs">
            <fieldset>
              <legend>Qty.</legend>
              <input
                type="number"
                name="qty"
                id="qty"
                min="1"
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                value={stockQuantity}
              />
            </fieldset>
            <fieldset>
              <legend>Price (₹)</legend>
              <input
                type="number"
                name="price"
                id="price"
                step="0.05"
                disabled={orderType === "Market"}
                onChange={(e) => setStockPrice(Number(e.target.value))}
                value={stockPrice}
                style={{
                  opacity: orderType === "Market" ? 0.5 : 1,
                }}
              />
            </fieldset>
          </div>
        </div>

        {/* Status Message */}
        {orderStatus && (
          <p
            className={`order-status ${
              orderStatus.includes("success") ? "status-success" : "status-error"
            }`}
          >
            {orderStatus}
          </p>
        )}

        {/* Footer */}
        <div className="buttons">
          <span className="margin-info">
            Margin required:{" "}
            <strong>₹{Number(marginRequired).toLocaleString("en-IN")}</strong>
          </span>
          <div>
            <button
              className={`btn ${isBuy ? "btn-blue" : "btn-red"}`}
              onClick={handleExecuteClick}
              disabled={isLoading}
            >
              {isLoading ? "Placing..." : isBuy ? "Buy" : "Sell"}
            </button>
            <button className="btn btn-grey" onClick={handleCancelClick}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyActionWindow;
