"use strict";

const canvas = document.getElementById("monthly-chart");
const chartMessage = document.getElementById("chart-message");
const monthDetails = document.getElementById("month-details");
const chartPages = document.querySelector(".chart-pages");
const previousMonths = document.getElementById("previous-months");
const nextMonths = document.getElementById("next-months");
const monthsPerPage = 12;

let chart;
let campaignTargets;
let monthCount = 0;
let firstMonth = 1;
let selectedIndex = -1;

// Date inputs return midnight UTC. Count from the start day, including a partial last month.
function campaignMonths(start, end) {
  const years = end.getUTCFullYear() - start.getUTCFullYear();
  const months = years * 12 + end.getUTCMonth() - start.getUTCMonth();
  return months + (end.getUTCDate() > start.getUTCDate() ? 1 : 0);
}

function monthlyTotals(total, months, duration) {
  // Round the cumulative target, so rounding each month's share never changes the final total.
  return months.map(month => month === duration ? total : Math.round(total * month / duration));
}

const compactCount = new Intl.NumberFormat("en-US", { notation: "compact" });

function createMonthlyChart() {
  return new Chart(canvas, {
    type: "bar",
    data: {
      labels: [],
      datasets: [
        { label: "Prospects", data: [], backgroundColor: "#646e7e", barPercentage: 0.9, maxBarThickness: 72, order: 3 },
        { label: "Leads", data: [], backgroundColor: "#808b9d", barPercentage: 0.76, maxBarThickness: 60, order: 2 },
        { label: "Customers", data: [], backgroundColor: "#b7bfcc", barPercentage: 0.64, maxBarThickness: 50, order: 1 }
      ]
    },
    options: {
      indexAxis: "x",
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      // Draw the smaller groups over the prospects bar, all starting at zero.
      datasets: { bar: { grouped: false, categoryPercentage: 1 } },
      interaction: { mode: "index", axis: "x", intersect: false },
      scales: {
        x: {
          title: { display: true, text: "Months", color: "#e1e6ee" },
          grid: { display: false },
          ticks: { maxRotation: 0, color: "#e1e6ee", font: { size: 11 } }
        },
        y: {
          title: { display: true, text: "People", color: "#e1e6ee" },
          beginAtZero: true,
          grid: { color: "#334052" },
          ticks: {
            color: "#e1e6ee",
            precision: 0,
            maxTicksLimit: 8,
            includeBounds: false,
            font: { size: 11 },
            callback: value => compactCount.format(value)
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          displayColors: false,
          backgroundColor: "#536073",
          borderColor: "#bcc5d0",
          borderWidth: 1,
          itemSort: (a, b) => a.datasetIndex - b.datasetIndex,
          callbacks: { title: items => "Month #" + items[0].label }
        }
      }
    }
  });
}

function showMonthPage() {
  const lastMonth = Math.min(firstMonth + monthsPerPage - 1, monthCount);
  const months = [];
  for (let month = firstMonth; month <= lastMonth; month++) {
    months.push(month);
  }

  chartPages.hidden = monthCount <= monthsPerPage;
  previousMonths.disabled = firstMonth === 1;
  nextMonths.disabled = lastMonth === monthCount;
  document.getElementById("month-range").textContent = firstMonth + "–" + lastMonth + " of " + monthCount;
  canvas.setAttribute("aria-label", "Cumulative prospects, leads and customers for months " +
    firstMonth + " through " + lastMonth + " of " + monthCount);

  chart.data.labels = months;
  const totals = [campaignTargets.prospects, campaignTargets.leads, campaignTargets.customers];
  chart.data.datasets.forEach((dataset, index) => {
    dataset.data = monthlyTotals(totals[index], months, monthCount);
  });
  chart.options.scales.y.max = campaignTargets.prospects;
  selectMonth(-1);
}

// Keyboard users can inspect the same three values as the pointer tooltip.
function selectMonth(index) {
  selectedIndex = index;
  const active = [];
  const details = [];
  if (index >= 0) {
    details.push("Month #" + chart.data.labels[index]);
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      active.push({ datasetIndex, index });
      details.push(dataset.label + ": " + dataset.data[index]);
    });
  }
  monthDetails.textContent = details.join(", ");
  chart.setActiveElements(active);
  chart.tooltip.setActiveElements(active, { x: 0, y: 0 });
  chart.update("none");
}

canvas.addEventListener("keydown", event => {
  if (!chart || !["ArrowRight", "ArrowLeft", "Escape"].includes(event.key)) return;
  event.preventDefault();
  const last = chart.data.labels.length - 1;
  if (event.key === "Escape") selectMonth(-1);
  if (event.key === "ArrowRight") selectMonth(Math.min(selectedIndex + 1, last));
  if (event.key === "ArrowLeft") selectMonth(selectedIndex < 0 ? last : Math.max(0, selectedIndex - 1));
});

canvas.addEventListener("blur", () => {
  if (chart) selectMonth(-1);
});

previousMonths.addEventListener("click", () => {
  firstMonth -= monthsPerPage;
  showMonthPage();
});

nextMonths.addEventListener("click", () => {
  firstMonth += monthsPerPage;
  showMonthPage();
});

function updateMonthlyChart(targets, start, end) {
  chartMessage.hidden = Boolean(targets);
  if (!targets) {
    chart?.destroy();
    chart = null;
    canvas.hidden = true;
    chartPages.hidden = true;
    monthDetails.textContent = "";
    return;
  }

  const duration = campaignMonths(start, end);
  if (duration !== monthCount) firstMonth = 1;
  monthCount = duration;
  campaignTargets = targets;
  canvas.hidden = false;
  if (!chart) chart = createMonthlyChart();
  showMonthPage();
}
