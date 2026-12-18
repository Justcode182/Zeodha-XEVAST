import React, { useState } from "react";
import axios from "axios";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const apiUrl = process.env.REACT_APP_API_URL || "";
      const dashboardUrl = process.env.REACT_APP_DASHBOARD_URL || "/dashboard";

      const res = await axios.post(`${apiUrl}/api/signup`, {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });

      // Store token and user info
      localStorage.setItem("zerodha_token", res.data.token);
      localStorage.setItem("zerodha_user", JSON.stringify(res.data.user));

      // Redirect to dashboard with token in URL (cross-port token transfer)
      const userParam = encodeURIComponent(JSON.stringify(res.data.user));
      window.location.href = `${dashboardUrl}?token=${res.data.token}&user=${userParam}`;
    } catch (err) {
      setError(
        err.response?.data?.error || "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "450px", marginTop: "60px", marginBottom: "60px" }}>
      <h1
        style={{
          textAlign: "center",
          marginBottom: "10px",
          fontSize: "28px",
          fontWeight: "600",
        }}
      >
        Signup to Zerodha
      </h1>
      <p
        style={{
          textAlign: "center",
          color: "#666",
          marginBottom: "30px",
          fontSize: "14px",
        }}
      >
        Create your account and start trading
      </p>

      {error && (
        <div
          className="alert alert-danger"
          style={{ fontSize: "14px", padding: "10px 15px" }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSignup}>
        <div className="mb-3">
          <label className="form-label" style={{ fontWeight: "500", fontSize: "14px" }}>
            Full Name
          </label>
          <input
            type="text"
            className="form-control"
            name="name"
            placeholder="Rahul Kumar"
            value={formData.name}
            onChange={handleChange}
            required
            style={{ padding: "10px 12px" }}
          />
        </div>

        <div className="mb-3">
          <label className="form-label" style={{ fontWeight: "500", fontSize: "14px" }}>
            User ID
          </label>
          <input
            type="text"
            className="form-control"
            name="username"
            placeholder="e.g. RK1234"
            value={formData.username}
            onChange={handleChange}
            required
            style={{ padding: "10px 12px" }}
          />
        </div>

        <div className="mb-3">
          <label className="form-label" style={{ fontWeight: "500", fontSize: "14px" }}>
            Email address
          </label>
          <input
            type="email"
            className="form-control"
            name="email"
            placeholder="your@email.com"
            value={formData.email}
            onChange={handleChange}
            required
            style={{ padding: "10px 12px" }}
          />
        </div>

        <div className="row mb-3">
          <div className="col">
            <label className="form-label" style={{ fontWeight: "500", fontSize: "14px" }}>
              Password
            </label>
            <input
              type="password"
              className="form-control"
              name="password"
              placeholder="Min 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
              style={{ padding: "10px 12px" }}
            />
          </div>
          <div className="col">
            <label className="form-label" style={{ fontWeight: "500", fontSize: "14px" }}>
              Confirm Password
            </label>
            <input
              type="password"
              className="form-control"
              name="confirmPassword"
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              style={{ padding: "10px 12px" }}
            />
          </div>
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
          {loading ? "Creating account..." : "Create Account"}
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
        Already have an account?{" "}
        <a href="/login" style={{ color: "#387ed1", textDecoration: "none" }}>
          Login
        </a>
      </p>
    </div>
  );
}

export default Signup;
