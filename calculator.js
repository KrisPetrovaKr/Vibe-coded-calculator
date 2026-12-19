"use strict";

const form = document.getElementById("lead-calculator");
const startDate = document.getElementById("campaign-start");
const endDate = document.getElementById("campaign-end");
const revenue = document.getElementById("total-revenue");
const orderValue = document.getElementById("average-order-value");
const leadRate = document.getElementById("lead-response-rate");
const prospectRate = document.getElementById("prospect-response-rate");

// Use cents and hundredths of a percent to avoid rounding errors such as 0.07 / 0.01.
function hundredths(value) {
  return Math.round(value * 100);
}

function calculateTargets(totalRevenue, averageOrder, leadPercent, prospectPercent) {
  // Each step needs enough whole people to reach the previous target.
  const fullRate = hundredths(100);
  const customers = Math.ceil(hundredths(totalRevenue) / hundredths(averageOrder));
  const leads = Math.ceil(customers * fullRate / hundredths(leadPercent));
  const prospects = Math.ceil(leads * fullRate / hundredths(prospectPercent));

  return { customers, leads, prospects };
}

function setError(input, message) {
  const error = document.getElementById(input.id + "-error");
  input.setCustomValidity(message);
  input.setAttribute("aria-invalid", String(Boolean(message)));
  if (error.textContent !== message) {
    error.textContent = message;
  }
}

function validateAmount(input) {
  const amount = input.valueAsNumber;
  if (!Number.isFinite(amount) || amount <= 0) {
    setError(input, "Enter an amount greater than zero.");
  } else if (input.validity.stepMismatch || amount < 0.01) {
    setError(input, "Use at most two decimal places.");
  } else if (!Number.isSafeInteger(hundredths(amount))) {
    setError(input, "Enter a smaller amount.");
  } else {
    setError(input, "");
  }
}

function validateInputs() {
  setError(startDate, startDate.value ? "" : "Choose a start date.");
  if (!endDate.value) {
    setError(endDate, "Choose an end date.");
  } else if (endDate.valueAsNumber <= startDate.valueAsNumber) {
    setError(endDate, "Choose a date after the campaign starts.");
  } else {
    setError(endDate, "");
  }

  validateAmount(revenue);
  validateAmount(orderValue);
  for (const rate of [leadRate, prospectRate]) {
    const valid = rate.valueAsNumber > 0 && rate.valueAsNumber <= 100;
    setError(rate, valid ? "" : "Choose a response rate above 0% and up to 100%.");
  }
  return form.checkValidity();
}

const countFormat = new Intl.NumberFormat("en-US");
const percentFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 2
});

function renderResults(targets) {
  for (const name of ["prospects", "leads", "customers"]) {
    const count = document.getElementById(name + "-count");
    const percentage = document.getElementById(name + "-percentage");
    const meter = document.getElementById(name + "-meter");

    // All three shares use prospects as their denominator.
    const share = targets ? targets[name] / targets.prospects : 0;
    count.value = targets ? countFormat.format(targets[name]) : "—";
    percentage.textContent = targets ? percentFormat.format(share) : "—";
    if (share > 0 && share < 0.0001) {
      percentage.textContent = "<0.01%";
    }
    meter.value = share * 100;
    meter.textContent = percentage.textContent;
    meter.setAttribute("aria-hidden", String(!targets));
  }

  updateMonthlyChart(targets, startDate.valueAsDate, endDate.valueAsDate);
}

function updateCalculator() {
  document.getElementById("lead-response-value").value = leadRate.valueAsNumber.toFixed(2) + "%";
  document.getElementById("prospect-response-value").value = prospectRate.valueAsNumber.toFixed(2) + "%";

  if (!validateInputs()) {
    renderResults(null);
    return;
  }

  const targets = calculateTargets(
    revenue.valueAsNumber, orderValue.valueAsNumber,
    leadRate.valueAsNumber, prospectRate.valueAsNumber
  );
  if (!Number.isSafeInteger(targets.prospects)) {
    setError(revenue, "The target is too large. Reduce revenue or increase the order value or rates.");
    renderResults(null);
    return;
  }
  renderResults(targets);
}

form.addEventListener("input", updateCalculator);
form.addEventListener("submit", (event) => event.preventDefault());
updateCalculator();
