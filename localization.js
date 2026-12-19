"use strict";

const translations = {
  en: {
    locale: "en-US",
    settings: "Campaign settings",
    language: "Language",
    currency: "Currency",
    USD: "$ US Dollar",
    EUR: "€ Euro",
    BGN: "лв. Bulgarian Lev",
    start: "Campaign Start",
    end: "Campaign End",
    revenue: "Total Revenue",
    orderValue: "Avg. Order Value",
    results: "Campaign results",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    prospectsShare: "Total prospects",
    leadsShare: "Leads as a percentage of prospects",
    customersShare: "Customers as a percentage of prospects",
    rates: "Response rates",
    leadRate: "Lead Response Rate",
    prospectRate: "Prospect Response Rate",
    positiveAmount: "Enter an amount greater than zero.",
    decimalPlaces: "Use at most two decimal places.",
    smallerAmount: "Enter a smaller amount.",
    missingStart: "Choose a start date.",
    missingEnd: "Choose an end date.",
    dateOrder: "Choose a date after the campaign starts.",
    invalidRate: "Choose a response rate above 0% and up to 100%.",
    largeTarget: "The target is too large. Reduce revenue or increase the order value or rates.",
    chartMessage: "Correct the highlighted fields to see the chart.",
    chartHelp: "Cumulative targets. Hover, tap, or use the up and down arrow keys to inspect a month.",
    chartLabel: range => "Cumulative prospects, leads and customers for months " + range,
    previous: "Previous",
    next: "Next",
    of: "of",
    months: "Months",
    month: "Month #",
    person: "person",
    people: "people"
  },
  bg: {
    locale: "bg-BG",
    settings: "Настройки на кампанията",
    language: "Език",
    currency: "Валута",
    USD: "$ Щатски долар",
    EUR: "€ Евро",
    BGN: "лв. Български лев",
    start: "Начало на кампанията",
    end: "Край на кампанията",
    revenue: "Общ оборот",
    orderValue: "Средна стойност на поръчката",
    results: "Резултати от кампанията",
    prospects: "Контакти",
    leads: "Потенциални клиенти",
    customers: "Клиенти",
    prospectsShare: "Общ брой контакти",
    leadsShare: "Дял на потенциалните клиенти от всички контакти",
    customersShare: "Дял на клиентите от всички контакти",
    rates: "Процент на отговорите",
    leadRate: "Процент на отговорите от потенциални клиенти",
    prospectRate: "Процент на отговорите от контакти",
    positiveAmount: "Въведете сума, по-голяма от нула.",
    decimalPlaces: "Въведете до два знака след десетичната запетая.",
    smallerAmount: "Въведете по-малка сума.",
    missingStart: "Изберете начална дата.",
    missingEnd: "Изберете крайна дата.",
    dateOrder: "Изберете крайна дата след началото на кампанията.",
    invalidRate: "Изберете процент на отговорите над 0% и до 100%.",
    largeTarget: "Броят е твърде голям. Намалете оборота или увеличете средната стойност на поръчката или процента на отговорите.",
    chartMessage: "Коригирайте отбелязаните полета, за да видите графиката.",
    chartHelp: "Цели с натрупване. Посочете или докоснете месец, или използвайте стрелките нагоре и надолу.",
    chartLabel: range => "Контакти, потенциални клиенти и клиенти с натрупване за месеците " + range,
    previous: "Назад",
    next: "Напред",
    of: "от",
    months: "Месеци",
    month: "Месец №",
    person: "човек",
    people: "души"
  }
};

const languageSelect = document.getElementById("language");
const currencySelect = document.getElementById("currency");
const currencySymbols = { USD: "$", EUR: "€", BGN: "лв." };
let messages;
let formats;

function applyLanguage() {
  messages = translations[languageSelect.value];
  document.documentElement.lang = languageSelect.value;
  formats = {
    count: new Intl.NumberFormat(messages.locale),
    compact: new Intl.NumberFormat(messages.locale, { notation: "compact" }),
    share: new Intl.NumberFormat(messages.locale, { style: "percent", maximumFractionDigits: 2 }),
    rate: new Intl.NumberFormat(messages.locale, { style: "percent", minimumFractionDigits: 2 })
  };

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = messages[element.dataset.i18n];
  }
  for (const element of document.querySelectorAll("[data-i18n-label]")) {
    element.setAttribute("aria-label", messages[element.dataset.i18nLabel]);
  }
}

// Both money fields use the same unit, so choosing a currency leaves their ratio unchanged.
function applyCurrency() {
  const code = currencySelect.value;
  document.documentElement.dataset.currency = code;
  document.getElementById("currency-name").textContent = messages[code];
  for (const symbol of document.querySelectorAll(".currency-symbol")) {
    symbol.textContent = currencySymbols[code];
  }
}

// Keep only the two display preferences. The calculator also works with storage disabled.
for (const select of [languageSelect, currencySelect]) {
  const key = "leadPredictor." + select.id;
  try {
    const saved = localStorage.getItem(key);
    if (Array.from(select.options).some(option => option.value === saved)) {
      select.value = saved;
    }
  } catch {
    // Keep the HTML default when the browser blocks storage.
  }
  select.addEventListener("change", () => {
    if (select === languageSelect) applyLanguage();
    applyCurrency();
    try {
      localStorage.setItem(key, select.value);
    } catch {
      // The selection still applies to the current page.
    }
  });
}

applyLanguage();
applyCurrency();
