import React, { useEffect, useState } from "react";
import axios from "axios";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";
import API_BASE_URL, { getToken, saveAuth, clearAuth } from "../utils/api";

const Home = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check for token in URL params (cross-port transfer from frontend)
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get("token");
    const urlUser = urlParams.get("user");

    if (urlToken) {
      try {
        const parsedUser = urlUser ? JSON.parse(decodeURIComponent(urlUser)) : null;
        saveAuth(urlToken, parsedUser);
        window.history.replaceState({}, document.title, "/dashboard");
      } catch (e) {
        console.error("Error parsing user from URL:", e);
      }
    }

    const token = getToken();
    if (!token) {
      window.location.href = "/login";
      return;
    }

    axios
      .get(`${API_BASE_URL}/api/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setIsAuth(true);
        setUser(res.data.user);
        setLoading(false);
      })
      .catch(() => {
        clearAuth();
        window.location.href = "/login";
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

  if (!isAuth) return null;

  return (
    <>
      <TopBar user={user} />
      <Dashboard user={user} />
    </>
  );
};

export default Home;
