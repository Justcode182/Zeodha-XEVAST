import React, { useState } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const chartColors = [
  "rgba(91, 141, 239, 0.7)",
  "rgba(0, 208, 156, 0.7)",
  "rgba(245, 104, 54, 0.7)",
  "rgba(168, 85, 247, 0.7)",
  "rgba(255, 206, 86, 0.7)",
  "rgba(236, 72, 153, 0.7)",
  "rgba(56, 189, 248, 0.7)",
  "rgba(252, 211, 77, 0.7)",
  "rgba(167, 243, 208, 0.7)",
];

export function DoughnutChart({ data }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prices = data.datasets[0]?.data || [];
  const total = prices.reduce((sum, value) => sum + Number(value || 0), 0);
  const safeIndex = activeIndex < prices.length ? activeIndex : 0;
  const activePrice = Number(prices[safeIndex] || 0);
  const allocation = total ? (activePrice / total) * 100 : 0;
  const activeLabel = data.labels[safeIndex] || "Watchlist";

  // Override colors for dark theme
  const darkData = {
    ...data,
    datasets: data.datasets.map((ds) => ({
      ...ds,
      backgroundColor: chartColors,
      borderColor: "rgba(30, 33, 48, 1)",
      borderWidth: 2,
    })),
  };

  const options = {
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1e2130",
        borderColor: "rgba(255,255,255,0.14)",
        borderWidth: 1,
        titleColor: "#ffffff",
        bodyColor: "#d4d7e2",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => {
            const percent = total ? (context.parsed / total) * 100 : 0;
            return ` Price: ₹${Number(context.parsed).toLocaleString("en-IN")} (${percent.toFixed(1)}%)`;
          },
        },
      },
    },
    cutout: "68%",
    onClick: (_, elements) => {
      if (elements.length) setActiveIndex(elements[0].index);
    },
    onHover: (_, elements) => {
      if (elements.length) setActiveIndex(elements[0].index);
    },
  };

  return (
    <section className="allocation-card" aria-label="Watchlist price allocation">
      <div className="allocation-heading">
        <div>
          <p className="allocation-eyebrow">WATCHLIST INSIGHT</p>
          <h3>Price allocation</h3>
        </div>
        <span className="allocation-total">₹{total.toLocaleString("en-IN")}</span>
      </div>

      <div className="doughnut-chart">
        <Doughnut data={darkData} options={options} />
        <div className="allocation-center" aria-live="polite">
          <span>{activeLabel}</span>
          <strong>{allocation.toFixed(1)}%</strong>
          <small>₹{activePrice.toLocaleString("en-IN")}</small>
        </div>
      </div>

      <p className="allocation-helper">Hover or select a slice to inspect its share.</p>
      <div className="allocation-chips" aria-label="Select an instrument">
        {data.labels.map((label, index) => (
          <button
            className={index === safeIndex ? "allocation-chip active" : "allocation-chip"}
            key={label}
            onClick={() => setActiveIndex(index)}
            type="button"
          >
            <i style={{ backgroundColor: chartColors[index % chartColors.length] }} />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
