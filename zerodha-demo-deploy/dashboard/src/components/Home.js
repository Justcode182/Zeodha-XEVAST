import React, { useEffect, useState } from "react";
import axios from "axios";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";

const Home = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("/api/verify")
      .then((res) => {
        setIsAuth(true);
        setUser(res.data.user);
        setLoading(false);
      })
      .catch((requestError) => {
        if (requestError.response?.status === 401) {
          window.location.replace("/login");
          return;
        }
        setError("The demo is temporarily unavailable.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "#0f1117",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div
          style={{
            width: "44px",
            height: "44px",
            border: "3px solid rgba(255,255,255,0.06)",
            borderTop: "3px solid #5b8def",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p style={{ color: "#5f6580", fontSize: "0.85rem", fontWeight: 500 }}>
          Loading your dashboard...
        </p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isAuth) {
    return <p role="alert" style={{ padding: "24px" }}>{error} <a href="/login">Return to demo</a></p>;
  }

  return (
    <>
      <div style={{ textAlign: "center", padding: "6px 12px", color: "#e8eaed" }}>
        Paper trading demo. Orders, prices, and funds are simulated.
      </div>
      <TopBar user={user} />
      <Dashboard user={user} />
    </>
  );
};

export default Home;
