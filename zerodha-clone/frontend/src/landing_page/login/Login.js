import React, { useState } from "react";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const apiUrl = process.env.REACT_APP_API_URL || "";
      const dashboardUrl = process.env.REACT_APP_DASHBOARD_URL || "/dashboard";

      const res = await axios.post(`${apiUrl}/api/login`, {
        email,
        password,
      });

      // Store token and user info in localStorage (for this port)
      localStorage.setItem("zerodha_token", res.data.token);
      localStorage.setItem("zerodha_user", JSON.stringify(res.data.user));

      // Redirect to dashboard with token in URL (cross-port token transfer)
      const userParam = encodeURIComponent(JSON.stringify(res.data.user));
      window.location.href = `${dashboardUrl}?token=${res.data.token}&user=${userParam}`;
    } catch (err) {
      setError(
        err.response?.data?.error || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "400px", marginTop: "80px", marginBottom: "80px" }}>
      <h1
        style={{
          textAlign: "center",
          marginBottom: "10px",
          fontSize: "28px",
          fontWeight: "600",
        }}
      >
        Login to Zerodha
      </h1>
      <p
        style={{
          textAlign: "center",
          color: "#666",
          marginBottom: "30px",
          fontSize: "14px",
        }}
      >
        Enter your credentials to access your trading dashboard
      </p>

      {error && (
        <div
          className="alert alert-danger"
          style={{ fontSize: "14px", padding: "10px 15px" }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div className="mb-3">
          <label
            className="form-label"
            style={{ fontWeight: "500", fontSize: "14px" }}
          >
            Email address
          </label>
          <input
            type="email"
            className="form-control"
            placeholder="demo@zerodha.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: "10px 12px" }}
          />
        </div>

        <div className="mb-3">
          <label
            className="form-label"
            style={{ fontWeight: "500", fontSize: "14px" }}
          >
            Password
          </label>
          <input
            type="password"
            className="form-control"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: "10px 12px" }}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
          style={{
            padding: "10px",
            fontSize: "16px",
            fontWeight: "500",
            backgroundColor: "#387ed1",
            border: "none",
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p
        style={{
          textAlign: "center",
          marginTop: "20px",
          fontSize: "14px",
          color: "#666",
        }}
      >
        Don't have an account?{" "}
        <a href="/signup" style={{ color: "#387ed1", textDecoration: "none" }}>
          Sign up
        </a>
      </p>

      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          fontSize: "13px",
          color: "#666",
          textAlign: "center",
        }}
      >
        <strong>Demo credentials:</strong>
        <br />
        Email: demo@zerodha.com | Password: demo123
      </div>
    </div>
  );
}

export default Login;
