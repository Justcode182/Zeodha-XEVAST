import React, { useState } from "react";

export default function DemoAccess() {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  async function startDemo() {
    setStarting(true);
    setError("");
    try {
      const response = await fetch("/api/demo/session", { method: "POST" });
      if (!response.ok) throw new Error("Session could not be started.");
      window.location.assign("/dashboard/");
    } catch {
      setError("The demo is temporarily unavailable. Please try again.");
      setStarting(false);
    }
  }

  return (
    <main className="container py-5 text-center">
      <h1>Trading demo</h1>
      <p>Try the dashboard as a guest using sample data and virtual funds.</p>
      <button className="btn btn-primary" onClick={startDemo} disabled={starting}>
        {starting ? "Starting..." : "Open demo dashboard"}
      </button>
      {error && <p className="text-danger mt-3" role="alert">{error}</p>}
    </main>
  );
}
