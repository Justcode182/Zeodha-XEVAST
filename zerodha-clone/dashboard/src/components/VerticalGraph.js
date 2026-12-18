import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const options = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
      labels: {
        color: "#9aa0b2",
        font: { family: "Inter", size: 12 },
      },
    },
    title: {
      display: true,
      text: "Stock Prices",
      color: "#e8eaed",
      font: { family: "Inter", size: 14, weight: 500 },
    },
    tooltip: {
      backgroundColor: "#1e2130",
      borderColor: "rgba(255,255,255,0.08)",
      borderWidth: 1,
      titleColor: "#e8eaed",
      bodyColor: "#9aa0b2",
      padding: 12,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      ticks: {
        color: "#5f6580",
        font: { family: "Inter", size: 10 },
      },
      grid: {
        color: "rgba(255,255,255,0.04)",
      },
    },
    y: {
      ticks: {
        color: "#5f6580",
        font: { family: "Inter", size: 10 },
      },
      grid: {
        color: "rgba(255,255,255,0.04)",
      },
    },
  },
};

export function VerticalGraph({ data }) {
  // Override bar colors for dark theme
  const darkData = {
    ...data,
    datasets: data.datasets.map((ds) => ({
      ...ds,
      backgroundColor: "rgba(91, 141, 239, 0.6)",
      borderColor: "rgba(91, 141, 239, 1)",
      borderWidth: 1,
      borderRadius: 4,
      hoverBackgroundColor: "rgba(91, 141, 239, 0.8)",
    })),
  };
  return <Bar options={options} data={darkData} />;
}
