import React, { useState, useEffect } from "react";
import Menu from "./Menu";

// Simulated realistic NIFTY/SENSEX with micro-fluctuations
const BASE_NIFTY = 22418.35;
const BASE_SENSEX = 73822.05;

const formatIndex = (val) =>
  val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const TopBar = ({ user }) => {
  const [nifty, setNifty] = useState(BASE_NIFTY);
  const [sensex, setSensex] = useState(BASE_SENSEX);
  const [niftyChange, setNiftyChange] = useState(+0.38);
  const [sensexChange, setSensexChange] = useState(+0.42);
  const [niftyFlash, setNiftyFlash] = useState(null);   // 'up' | 'down' | null
  const [sensexFlash, setSensexFlash] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setNifty((prev) => {
        const delta = (Math.random() - 0.49) * 12;
        const next = parseFloat((prev + delta).toFixed(2));
        const change = parseFloat(((next - BASE_NIFTY) / BASE_NIFTY * 100).toFixed(2));
        setNiftyChange(change);
        setNiftyFlash(delta >= 0 ? "up" : "down");
        setTimeout(() => setNiftyFlash(null), 400);
        return next;
      });
      setSensex((prev) => {
        const delta = (Math.random() - 0.49) * 35;
        const next = parseFloat((prev + delta).toFixed(2));
        const change = parseFloat(((next - BASE_SENSEX) / BASE_SENSEX * 100).toFixed(2));
        setSensexChange(change);
        setSensexFlash(delta >= 0 ? "up" : "down");
        setTimeout(() => setSensexFlash(null), 400);
        return next;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="topbar-container">
      <div className="indices-container">
        <div
          className="nifty"
          style={{
            transition: "background 0.3s",
            background: niftyFlash === "up"
              ? "rgba(0,208,156,0.08)"
              : niftyFlash === "down"
              ? "rgba(235,91,60,0.08)"
              : "transparent",
            borderRadius: "6px",
            padding: "2px 8px",
          }}
        >
          <p className="index">NIFTY 50</p>
          <p
            className="index-points"
            style={{
              color: niftyChange >= 0 ? "#00d09c" : "#eb5b3c",
              fontWeight: 600,
            }}
          >
            {formatIndex(nifty)}
          </p>
          <p
            className="percent"
            style={{
              color: niftyChange >= 0 ? "#00d09c" : "#eb5b3c",
              fontSize: "0.72rem",
            }}
          >
            {niftyChange >= 0 ? "▲" : "▼"} {Math.abs(niftyChange).toFixed(2)}%
          </p>
        </div>
        <div
          className="sensex"
          style={{
            transition: "background 0.3s",
            background: sensexFlash === "up"
              ? "rgba(0,208,156,0.08)"
              : sensexFlash === "down"
              ? "rgba(235,91,60,0.08)"
              : "transparent",
            borderRadius: "6px",
            padding: "2px 8px",
          }}
        >
          <p className="index">SENSEX</p>
          <p
            className="index-points"
            style={{
              color: sensexChange >= 0 ? "#00d09c" : "#eb5b3c",
              fontWeight: 600,
            }}
          >
            {formatIndex(sensex)}
          </p>
          <p
            className="percent"
            style={{
              color: sensexChange >= 0 ? "#00d09c" : "#eb5b3c",
              fontSize: "0.72rem",
            }}
          >
            {sensexChange >= 0 ? "▲" : "▼"} {Math.abs(sensexChange).toFixed(2)}%
          </p>
        </div>
      </div>
      <Menu user={user} />
    </div>
  );
};

export default TopBar;
