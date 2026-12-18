import React, { useState } from "react";
import { Link } from "react-router-dom";

const Menu = ({ user }) => {
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [error, setError] = useState("");

  const handleMenuClick = (index) => {
    setSelectedMenu(index);
  };

  const handleProfileClick = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/demo/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Logout failed.");
      window.location.assign("/");
    } catch {
      setError("Could not end the demo session.");
    }
  };

  const menuClass = "menu";
  const activeMenuClass = "menu selected";

  const getInitials = () => {
    if (user && user.name) {
      return user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return "ZU";
  };

  return (
    <div className="menu-container">
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <svg width="28" height="28" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M25 0L50 15V35L25 50L0 35V15L25 0Z" fill="#e85325"/>
          <path d="M25 8L42 18V32L25 42L8 32V18L25 8Z" fill="#f36c21"/>
          <path d="M25 15L35 21V29L25 35L15 29V21L25 15Z" fill="#fff"/>
        </svg>
        <span style={{
          fontSize: "1rem",
          fontWeight: 700,
          color: "#e8eaed",
          letterSpacing: "0.5px",
        }}>
          Trading Demo
        </span>
      </div>
      <div className="menus">
        <ul>
          <li>
            <Link style={{ textDecoration: "none" }} to="/" onClick={() => handleMenuClick(0)}>
              <p className={selectedMenu === 0 ? activeMenuClass : menuClass}>Dashboard</p>
            </Link>
          </li>
          <li>
            <Link style={{ textDecoration: "none" }} to="/orders" onClick={() => handleMenuClick(1)}>
              <p className={selectedMenu === 1 ? activeMenuClass : menuClass}>Orders</p>
            </Link>
          </li>
          <li>
            <Link style={{ textDecoration: "none" }} to="/holdings" onClick={() => handleMenuClick(2)}>
              <p className={selectedMenu === 2 ? activeMenuClass : menuClass}>Holdings</p>
            </Link>
          </li>
          <li>
            <Link style={{ textDecoration: "none" }} to="/positions" onClick={() => handleMenuClick(3)}>
              <p className={selectedMenu === 3 ? activeMenuClass : menuClass}>Positions</p>
            </Link>
          </li>
          <li>
            <Link style={{ textDecoration: "none" }} to="/funds" onClick={() => handleMenuClick(4)}>
              <p className={selectedMenu === 4 ? activeMenuClass : menuClass}>Funds</p>
            </Link>
          </li>
          <li>
            <Link style={{ textDecoration: "none" }} to="/apps" onClick={() => handleMenuClick(6)}>
              <p className={selectedMenu === 6 ? activeMenuClass : menuClass}>Apps</p>
            </Link>
          </li>
        </ul>
        <hr />
        <div className="profile" onClick={handleProfileClick}>
          <div className="avatar">{getInitials()}</div>
          <p className="username">{user ? user.username : "USERID"}</p>
        </div>

        {isProfileDropdownOpen && (
          <div
            style={{
              position: "absolute",
              top: "50px",
              right: "0",
              background: "#1e2130",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "10px",
              padding: "4px 0",
              boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
              zIndex: 1000,
              minWidth: "200px",
              animation: "fadeIn 0.15s ease-out",
              backdropFilter: "blur(12px)",
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <p style={{ margin: 0, fontWeight: 600, fontSize: "13px", color: "#e8eaed" }}>
                {user ? user.name : "User"}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#5f6580" }}>
                {user ? user.email : ""}
              </p>
            </div>
            <div
              style={{
                padding: "10px 18px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                cursor: "pointer",
                fontSize: "13px",
                color: "#9aa0b2",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "rgba(255,255,255,0.04)";
                e.target.style.color = "#e8eaed";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "#9aa0b2";
              }}
              onClick={() => window.location.assign("/")}
            >
              ← Back to Website
            </div>
            <div
              style={{
                padding: "10px 18px",
                cursor: "pointer",
                fontSize: "13px",
                color: "#eb5b3c",
                transition: "all 0.15s ease",
                borderRadius: "0 0 10px 10px",
              }}
              onClick={handleLogout}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "rgba(235,91,60,0.08)";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
              }}
            >
              End demo
            </div>
            {error && <p role="alert" style={{ padding: "8px 18px" }}>{error}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;
