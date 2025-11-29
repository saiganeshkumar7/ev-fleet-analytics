// Mobile nav toggle
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });

  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName.toLowerCase() === "a") {
      navLinks.classList.remove("show");
    }
  });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href");
    if (targetId && targetId.length > 1) {
      e.preventDefault();
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });
});

// Back to top button
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (!backToTop) return;
  if (window.scrollY > 300) {
    backToTop.style.display = "flex";
    backToTop.style.opacity = "1";
  } else {
    backToTop.style.opacity = "0";
    backToTop.style.display = "none";
  }
});

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Set current year in footer
const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

/* ================================
   Interactive charts (Chart.js)
   ================================ */

/**
 * Realistic anomaly scores:
 *  - Mostly low (normal)
 *  - Some windows with spikes > threshold (anomalies)
 */
const anomalyTime = Array.from({ length: 40 }, (_, i) => i + 1);
const anomalyScore = [
  0.09, 0.102, 0.107, 0.112, 0.107, 0.114, 0.122, 0.115, 0.11, 0.659,
  0.591, 0.101, 0.091, 0.081, 0.083, 0.084, 0.071, 0.08, 0.081, 0.073,
  0.075, 0.071, 0.078, 0.071, 0.694, 0.598, 0.565, 0.061, 0.055, 0.053,
  0.055, 0.05, 0.052, 0.052, 0.653, 0.065, 0.062, 0.073, 0.076, 0.09
];
const anomalyThreshold = 0.35;

/**
 * Realistic RUL curve:
 *  - Starts high and decays smoothly towards a low value
 */
const rulTime = Array.from({ length: 30 }, (_, i) => i + 1);
const predictedRUL = [
  110.9, 102.9, 95.6, 90.0, 85.2, 81.7, 76.2, 71.7, 66.7, 63.8,
  59.0, 54.6, 51.5, 49.9, 45.5, 41.9, 41.0, 37.7, 36.2, 34.5,
  31.7, 28.8, 28.1, 25.8, 24.3, 20.5, 16.9, 13.7, 10.4, 7.3
];

// Create charts once window & Chart.js are ready
window.addEventListener("load", () => {
  // Anomaly chart
  const anomalyCanvas = document.getElementById("anomalyChart");
  if (anomalyCanvas && window.Chart) {
    const ctx = anomalyCanvas.getContext("2d");
    const anomalyFlags = anomalyScore.map((s) => (s > anomalyThreshold ? s : null));

    new Chart(ctx, {
      type: "line",
      data: {
        labels: anomalyTime,
        datasets: [
          {
            label: "Anomaly Score",
            data: anomalyScore,
            borderColor: "#2563eb",
            backgroundColor: "rgba(37, 99, 235, 0.05)",
            borderWidth: 1.8,
            tension: 0.3,
            pointRadius: 0
          },
          {
            label: "Anomalies",
            data: anomalyFlags,
            borderColor: "transparent",
            backgroundColor: "#dc2626",
            pointRadius: 4,
            pointStyle: "circle",
            type: "scatter"
          },
          {
            label: "Threshold",
            data: anomalyTime.map(() => anomalyThreshold),
            borderColor: "#9ca3af",
            borderWidth: 1,
            borderDash: [6, 4],
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: { font: { size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `Score: ${ctx.parsed.y.toFixed(3)}`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: "Time step" },
            grid: { color: "rgba(148, 163, 184, 0.25)" }
          },
          y: {
            title: { display: true, text: "Anomaly score" },
            grid: { color: "rgba(148, 163, 184, 0.2)" },
            suggestedMin: 0,
            suggestedMax: 0.8
          }
        }
      }
    });
  }

  // RUL chart
  const rulCanvas = document.getElementById("rulChart");
  if (rulCanvas && window.Chart) {
    const ctx2 = rulCanvas.getContext("2d");

    new Chart(ctx2, {
      type: "line",
      data: {
        labels: rulTime,
        datasets: [
          {
            label: "Predicted RUL",
            data: predictedRUL,
            borderColor: "#16a34a",
            backgroundColor: "rgba(22, 163, 74, 0.08)",
            borderWidth: 1.8,
            tension: 0.3,
            pointRadius: 2
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: { font: { size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `RUL: ${ctx.parsed.y.toFixed(1)} units`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: "Time step" },
            grid: { color: "rgba(148, 163, 184, 0.25)" }
          },
          y: {
            title: { display: true, text: "Remaining Useful Life (units)" },
            grid: { color: "rgba(148, 163, 184, 0.2)" }
          }
        }
      }
    });
  }
});

/* ================================
   Simulated real-time alerts
   ================================ */

const simulatedAlerts = [
  {
    ts: "10:00:02",
    vehicle: "EV-07",
    message: "Battery temperature exceeded 55°C for 3 minutes.",
    severity: "critical"
  },
  {
    ts: "10:02:30",
    vehicle: "EV-12",
    message: "Current spike detected during uphill acceleration.",
    severity: "warning"
  },
  {
    ts: "10:05:18",
    vehicle: "EV-03",
    message: "Anomaly score above threshold (0.59) on drive cycle.",
    severity: "critical"
  },
  {
    ts: "10:08:40",
    vehicle: "EV-19",
    message: "RUL estimated below 15 units – plan maintenance.",
    severity: "warning"
  },
  {
    ts: "10:12:05",
    vehicle: "EV-07",
    message: "Battery temperature returned to nominal range.",
    severity: "info"
  }
];

(function initAlerts() {
  const alertContainer = document.getElementById("alertStream");
  if (!alertContainer) return;

  let index = 0;

  function pushAlert() {
    if (index >= simulatedAlerts.length) return;

    const a = simulatedAlerts[index];
    const div = document.createElement("div");
    div.className = "alert-item";

    const left = document.createElement("div");
    left.innerHTML = `<strong>${a.vehicle}</strong> – ${a.message}
      <div class="alert-meta">${a.ts}</div>`;

    const right = document.createElement("span");
    right.className = `alert-badge ${a.severity}`;
    right.textContent = a.severity.toUpperCase();

    div.appendChild(left);
    div.appendChild(right);

    alertContainer.prepend(div);
    index++;
  }

  // Add first alert immediately
  pushAlert();

  // Add a new alert every 3 seconds
  const intervalId = setInterval(() => {
    if (index >= simulatedAlerts.length) {
      clearInterval(intervalId);
      return;
    }
    pushAlert();
  }, 3000);
})();
