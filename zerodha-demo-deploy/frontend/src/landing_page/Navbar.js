import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/verify")
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setUserData(data?.user ?? null))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/demo/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Logout failed.");
      window.location.assign("/");
    } catch {
      setError("Could not end the demo session.");
    }
  };

  return (
    <nav
      className="navbar navbar-expand-lg border-bottom"
      style={{ backgroundColor: "#FFF" }}
    >
      <div className="container p-2">
        <Link className="navbar-brand" to="/">
          <img
            src="media/images/logo.svg"
            style={{ width: "25%" }}
            alt="Logo"
          />
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
          aria-controls="navbarSupportedContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <form className="d-flex" role="search">
            <ul className="navbar-nav mb-lg-0">
              <li className="nav-item">
                <Link className="nav-link active" to="/about">
                  About
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/product">
                  Product
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/pricing">
                  Pricing
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/support">
                  Support
                </Link>
              </li>

              {userData ? (
                <>
                  <li className="nav-item">
                    <a
                      className="nav-link"
                      href="/dashboard/"
                      style={{
                        color: "#387ed1",
                        fontWeight: "600",
                      }}
                    >
                      Dashboard
                    </a>
                  </li>
                  <li className="nav-item d-flex align-items-center">
                    <span
                      style={{
                        backgroundColor: "#387ed1",
                        color: "#fff",
                        borderRadius: "50%",
                        width: "34px",
                        height: "34px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "14px",
                        fontWeight: "600",
                        marginRight: "8px",
                      }}
                    >
                      {userData?.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2) || "U"}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={handleLogout}
                      style={{
                        color: "#e53935",
                        fontSize: "0.95rem",
                        border: "1px solid #e53935",
                        padding: "4px 14px",
                      }}
                    >
                      End demo
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <Link
                      className="nav-link"
                      to="/login"
                      style={{
                        backgroundColor: "#387ed1",
                        color: "#fff",
                        borderRadius: "6px",
                        padding: "8px 22px",
                        fontWeight: "600",
                        fontSize: "1rem",
                      }}
                    >
                      Try demo
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </form>
          {error && <p className="text-danger m-0 ms-3" role="alert">{error}</p>}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
