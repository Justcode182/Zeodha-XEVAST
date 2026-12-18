import React from "react";

const apps = [
  {
    name: "Kite",
    desc: "Our ultra-fast flagship trading platform with streaming market data, advanced charts, and more.",
    icon: "📊",
    color: "rgba(91, 141, 239, 0.1)",
    border: "rgba(91, 141, 239, 0.15)",
  },
  {
    name: "Console",
    desc: "Comprehensive reports and tax P&L statements for the financial year.",
    icon: "📋",
    color: "rgba(0, 208, 156, 0.1)",
    border: "rgba(0, 208, 156, 0.15)",
  },
  {
    name: "Coin",
    desc: "Buy direct mutual funds online, commission-free, delivered to your Demat.",
    icon: "🪙",
    color: "rgba(245, 104, 54, 0.1)",
    border: "rgba(245, 104, 54, 0.15)",
  },
  {
    name: "Kite Connect",
    desc: "Build powerful trading platforms and experiences with our super simple HTTP/JSON APIs.",
    icon: "🔌",
    color: "rgba(168, 85, 247, 0.1)",
    border: "rgba(168, 85, 247, 0.15)",
  },
  {
    name: "Varsity",
    desc: "An easy to grasp, collection of stock market lessons with in-depth coverage.",
    icon: "📚",
    color: "rgba(56, 189, 248, 0.1)",
    border: "rgba(56, 189, 248, 0.15)",
  },
];

const Apps = () => {
  return (
    <div>
      <h3 className="title">Apps & Platforms</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "16px",
          marginTop: "16px",
        }}
      >
        {apps.map((app, i) => (
          <div
            key={i}
            style={{
              background: app.color,
              border: `1px solid ${app.border}`,
              borderRadius: "12px",
              padding: "24px",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <span style={{ fontSize: "1.8rem" }}>{app.icon}</span>
            <h4
              style={{
                color: "#e8eaed",
                fontSize: "1rem",
                fontWeight: 600,
                marginTop: "12px",
                marginBottom: "8px",
              }}
            >
              {app.name}
            </h4>
            <p
              style={{
                color: "#9aa0b2",
                fontSize: "0.82rem",
                lineHeight: 1.5,
              }}
            >
              {app.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Apps;
