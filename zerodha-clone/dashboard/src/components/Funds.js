import React, { useState, useEffect } from "react";
import axios from "axios";
import API_BASE_URL, { authHeaders } from "../utils/api";

const Funds = () => {
  const [funds, setFunds] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showCommodityMsg, setShowCommodityMsg] = useState(false);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", type: "" });

  const fetchFunds = () => {
    axios
      .get(`${API_BASE_URL}/api/funds`, authHeaders())
      .then((res) => {
        setFunds(res.data.funds);
        setTransactions(res.data.transactions || []);
      })
      .catch((err) => console.error("Error fetching funds:", err));
  };

  useEffect(() => {
    fetchFunds();
  }, []);

  const handleAddFunds = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      setFeedback({ message: "Enter a valid amount", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/funds/add`,
        { amount: val },
        authHeaders()
      );
      setFeedback({ message: res.data.message, type: "success" });
      setFunds(res.data.funds);
      setAmount("");
      fetchFunds();
      setTimeout(() => {
        setShowAddModal(false);
        setFeedback({ message: "", type: "" });
      }, 1500);
    } catch (err) {
      setFeedback({
        message: err.response?.data?.error || "Failed to add funds",
        type: "error",
      });
    }
    setLoading(false);
  };

  const handleWithdraw = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      setFeedback({ message: "Enter a valid amount", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/funds/withdraw`,
        { amount: val },
        authHeaders()
      );
      setFeedback({ message: res.data.message, type: "success" });
      setFunds(res.data.funds);
      setAmount("");
      fetchFunds();
      setTimeout(() => {
        setShowWithdrawModal(false);
        setFeedback({ message: "", type: "" });
      }, 1500);
    } catch (err) {
      setFeedback({
        message: err.response?.data?.error || "Withdrawal failed",
        type: "error",
      });
    }
    setLoading(false);
  };

  const quickAmounts = [500, 1000, 5000, 10000, 25000, 50000];

  const f = funds || {
    availableMargin: 0,
    usedMargin: 0,
    availableCash: 0,
    openingBalance: 0,
    payin: 0,
    span: 0,
    deliveryMargin: 0,
    exposure: 0,
    optionsPremium: 0,
    collateralLiquid: 0,
    collateralEquity: 0,
    totalCollateral: 0,
  };

  const formatNum = (n) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Modal overlay style
  const overlayStyle = {
    position: "fixed",
    top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.6)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2000,
    animation: "fadeIn 0.15s ease-out",
  };

  const modalStyle = {
    background: "var(--bg-card, #1e2130)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "16px",
    padding: "0",
    width: "420px",
    maxWidth: "90vw",
    boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
    animation: "slideUpBuy 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
    overflow: "hidden",
  };

  const renderModal = (type) => {
    const isAdd = type === "add";
    return (
      <div style={overlayStyle} onClick={() => { isAdd ? setShowAddModal(false) : setShowWithdrawModal(false); setFeedback({ message: "", type: "" }); setAmount(""); }}>
        <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div style={{
            padding: "20px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 600, color: "#e8eaed" }}>
              {isAdd ? "💰 Add Funds" : "💸 Withdraw Funds"}
            </h3>
            <button
              onClick={() => { isAdd ? setShowAddModal(false) : setShowWithdrawModal(false); setFeedback({ message: "", type: "" }); setAmount(""); }}
              style={{
                background: "none", border: "none", color: "#5f6580",
                fontSize: "1.2rem", cursor: "pointer", padding: "4px 8px",
              }}
            >✕</button>
          </div>

          {/* Body */}
          <div style={{ padding: "24px" }}>
            {/* Available balance */}
            <div style={{
              background: "rgba(255,255,255,0.03)",
              borderRadius: "10px",
              padding: "14px 16px",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
              <span style={{ fontSize: "0.82rem", color: "#5f6580" }}>Available Cash</span>
              <span style={{ fontSize: "1.1rem", fontWeight: 600, color: "#00d09c" }}>₹{formatNum(f.availableCash)}</span>
            </div>

            {/* Amount input */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ fontSize: "0.78rem", color: "#5f6580", marginBottom: "8px", display: "block", fontWeight: 500 }}>
                Enter Amount (₹)
              </label>
              <div style={{
                display: "flex", alignItems: "center",
                background: "rgba(20,22,31,0.6)",
                border: amount ? "1px solid var(--accent-blue, #5b8def)" : "1px solid rgba(255,255,255,0.1)",
                borderRadius: "10px",
                padding: "0 16px",
                transition: "border-color 0.2s ease",
              }}>
                <span style={{ fontSize: "1.2rem", color: "#5f6580", marginRight: "8px" }}>₹</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  autoFocus
                  style={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "#e8eaed",
                    fontSize: "1.4rem",
                    fontWeight: 600,
                    padding: "14px 0",
                    width: "100%",
                    fontFamily: "Inter, sans-serif",
                  }}
                />
              </div>
            </div>

            {/* Quick amount buttons */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "20px" }}>
              {quickAmounts.map((q) => (
                <button
                  key={q}
                  onClick={() => setAmount(q.toString())}
                  style={{
                    background: amount === q.toString() ? "rgba(91,141,239,0.15)" : "rgba(255,255,255,0.04)",
                    border: amount === q.toString() ? "1px solid rgba(91,141,239,0.3)" : "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    color: amount === q.toString() ? "#5b8def" : "#9aa0b2",
                    fontSize: "0.82rem",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  ₹{q.toLocaleString()}
                </button>
              ))}
            </div>

            {/* UPI info */}
            {isAdd && (
              <p style={{ fontSize: "0.78rem", color: "#5f6580", marginBottom: "16px" }}>
                💳 Funds will be added instantly via UPI/Net Banking
              </p>
            )}
            {!isAdd && (
              <p style={{ fontSize: "0.78rem", color: "#5f6580", marginBottom: "16px" }}>
                🏦 Funds will be credited to your bank account within 24 hours
              </p>
            )}

            {/* Feedback */}
            {feedback.message && (
              <div style={{
                padding: "12px 16px",
                borderRadius: "8px",
                marginBottom: "16px",
                fontSize: "0.88rem",
                fontWeight: 500,
                background: feedback.type === "success" ? "rgba(0,208,156,0.1)" : "rgba(235,91,60,0.1)",
                color: feedback.type === "success" ? "#00d09c" : "#eb5b3c",
                border: `1px solid ${feedback.type === "success" ? "rgba(0,208,156,0.2)" : "rgba(235,91,60,0.2)"}`,
              }}>
                {feedback.type === "success" ? "✅ " : "⚠️ "}{feedback.message}
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{
            padding: "16px 24px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            background: "rgba(15,17,23,0.5)",
          }}>
            <button
              onClick={() => { isAdd ? setShowAddModal(false) : setShowWithdrawModal(false); setFeedback({ message: "", type: "" }); setAmount(""); }}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                background: "rgba(255,255,255,0.06)",
                color: "#9aa0b2",
                fontSize: "0.88rem",
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "Inter, sans-serif",
              }}
            >Cancel</button>
            <button
              onClick={isAdd ? handleAddFunds : handleWithdraw}
              disabled={loading || !amount}
              style={{
                padding: "10px 28px",
                borderRadius: "8px",
                border: "none",
                background: isAdd ? "#00d09c" : "#5b8def",
                color: "#fff",
                fontSize: "0.88rem",
                fontWeight: 600,
                cursor: loading ? "wait" : "pointer",
                opacity: (!amount || loading) ? 0.5 : 1,
                fontFamily: "Inter, sans-serif",
                transition: "all 0.15s ease",
              }}
            >
              {loading ? "Processing..." : (isAdd ? "Add Funds" : "Withdraw")}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="funds">
        <p>Instant, zero-cost fund transfers with UPI</p>
        <button
          className="btn btn-green"
          style={{ marginRight: "8px" }}
          onClick={() => { setShowAddModal(true); setAmount(""); setFeedback({ message: "", type: "" }); }}
        >
          + Add funds
        </button>
        <button
          className="btn"
          style={{ background: "var(--bg-hover)", color: "var(--text-secondary)" }}
          onClick={() => { setShowWithdrawModal(true); setAmount(""); setFeedback({ message: "", type: "" }); }}
        >
          ↑ Withdraw
        </button>
      </div>

      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="col" style={{ padding: 0, background: "transparent", border: "none" }}>
          <span>
            <p style={{
              fontSize: "var(--font-xs, 0.78rem)",
              textTransform: "uppercase",
              letterSpacing: "0.8px",
              fontWeight: 600,
              color: "var(--text-muted)",
              marginBottom: "16px",
            }}>
              Equity
            </p>
          </span>

          <div className="table">
            <div className="data">
              <p>Available margin</p>
              <p className="imp colored">{formatNum(f.availableMargin)}</p>
            </div>
            <div className="data">
              <p>Used margin</p>
              <p className="imp">{formatNum(f.usedMargin)}</p>
            </div>
            <div className="data">
              <p>Available cash</p>
              <p className="imp">{formatNum(f.availableCash)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Opening Balance</p>
              <p>{formatNum(f.openingBalance)}</p>
            </div>
            <div className="data">
              <p>Payin</p>
              <p>{formatNum(f.payin)}</p>
            </div>
            <div className="data">
              <p>SPAN</p>
              <p>{formatNum(f.span)}</p>
            </div>
            <div className="data">
              <p>Delivery margin</p>
              <p>{formatNum(f.deliveryMargin)}</p>
            </div>
            <div className="data">
              <p>Exposure</p>
              <p>{formatNum(f.exposure)}</p>
            </div>
            <div className="data">
              <p>Options premium</p>
              <p>{formatNum(f.optionsPremium)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Collateral (Liquid funds)</p>
              <p>{formatNum(f.collateralLiquid)}</p>
            </div>
            <div className="data">
              <p>Collateral (Equity)</p>
              <p>{formatNum(f.collateralEquity)}</p>
            </div>
            <div className="data">
              <p>Total Collateral</p>
              <p>{formatNum(f.totalCollateral)}</p>
            </div>
          </div>

          {/* Recent Transactions */}
          {transactions.length > 0 && (
            <div style={{ marginTop: "24px" }}>
              <p style={{
                fontSize: "var(--font-xs, 0.78rem)",
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                fontWeight: 600,
                color: "var(--text-muted)",
                marginBottom: "12px",
              }}>Recent Transactions</p>
              {transactions.map((txn, i) => (
                <div key={i} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  borderBottom: "1px solid var(--border, rgba(255,255,255,0.06))",
                }}>
                  <div>
                    <p style={{ fontSize: "0.88rem", color: "var(--text-primary, #e8eaed)", margin: 0, fontWeight: 500 }}>
                      {txn.type === "DEPOSIT" ? "💰 " : "💸 "}{txn.type}
                    </p>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-muted, #5f6580)", margin: "2px 0 0" }}>
                      {new Date(txn.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <span style={{
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: txn.type === "DEPOSIT" ? "var(--profit, #00d09c)" : "var(--loss, #eb5b3c)",
                  }}>
                    {txn.type === "DEPOSIT" ? "+" : "-"}₹{txn.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col" style={{ padding: 0, background: "transparent", border: "none" }}>
          <div className="commodity">
            {showCommodityMsg ? (
              <>
                <p style={{ color: "var(--profit, #00d09c)", fontWeight: 600 }}>
                  ✅ Request submitted! We'll get back to you soon.
                </p>
                <button
                  className="btn"
                  style={{ background: "var(--bg-hover)", color: "var(--text-secondary)" }}
                  onClick={() => setShowCommodityMsg(false)}
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <p>You don't have a commodity account</p>
                <button
                  className="btn btn-blue"
                  onClick={() => setShowCommodityMsg(true)}
                >
                  Open Account
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddModal && renderModal("add")}
      {showWithdrawModal && renderModal("withdraw")}
    </>
  );
};

export default Funds;
