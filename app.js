const STORAGE_KEY = "workHoursTracker.records.v1";
const THEME_KEY = "workHoursTracker.theme";

const $ = (id) => document.getElementById(id);
const form = $("workForm");
let latestCalculation = null;

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatDuration(totalMinutes) {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  return `${pad(hours)}:${pad(minutes)}`;
}

function parseDuration(value) {
  const match = /^(\d{1,3}):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function displayDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit", month: "short", year: "numeric"
  }).format(date);
}

function formatClock(date = new Date()) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function updateClock() {
  const now = new Date();
  $("liveClock").textContent = `${formatClock(now)}:${pad(now.getSeconds())}`;
  $("currentTimeInput").textContent = formatClock(now);
  $("todayLabel").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long", month: "long", day: "numeric"
  }).format(now).toUpperCase();
}

function calculate() {
  const worked = parseDuration($("workedHours").value);
  const target = parseDuration($("targetHours").value);
  if (worked === null || target === null || target <= 0) {
    $("formMessage").textContent = "Enter valid durations in HH:MM format.";
    $("formMessage").style.color = "#d97757";
    return null;
  }

  const remaining = Math.max(0, target - worked);
  const now = new Date();
  const leaving = new Date(now.getTime() + remaining * 60 * 1000);
  const percent = Math.min(100, Math.round((worked / target) * 100));
  const date = $("workDate").value || localDateString();

  $("completedDisplay").textContent = formatDuration(worked);
  $("targetDisplay").textContent = formatDuration(target);
  $("remainingDisplay").textContent = formatDuration(remaining);
  $("leavingDisplay").textContent = remaining === 0 ? "Completed" : formatClock(leaving);
  $("progressPercent").textContent = `${percent}%`;
  $("progressBar").style.width = `${percent}%`;
  $("progressRing").style.setProperty("--progress", `${percent}%`);
  $("dateChip").textContent = displayDate(date);
  $("leavingHint").textContent = remaining === 0
    ? "Your daily target is complete."
    : `At the current pace, you can leave at ${formatClock(leaving)}. This estimate updates with the current time.`;

  latestCalculation = { date, worked, target };
  $("formMessage").textContent = "Calculation updated.";
  $("formMessage").style.color = "var(--green)";
  return latestCalculation;
}

function renderHistory() {
  const records = getRecords().sort((a, b) => b.date.localeCompare(a.date));
  const body = $("historyBody");
  body.innerHTML = "";

  if (!records.length) {
    const row = document.createElement("tr");
    row.className = "empty-row";
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No saved workdays yet. Save today's record to get started.";
    row.appendChild(cell);
    body.appendChild(row);
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    const difference = record.worked - record.target;
    const values = [
      displayDate(record.date),
      formatDuration(record.worked),
      formatDuration(record.target),
      `${difference >= 0 ? "+" : "−"}${formatDuration(Math.abs(difference))}`
    ];
    values.forEach((value, index) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      if (index === 3) cell.className = difference >= 0 ? "difference-positive" : "difference-negative";
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-row";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete record for ${record.date}`);
    deleteButton.addEventListener("click", () => {
      setRecords(getRecords().filter((item) => item.date !== record.date));
      renderHistory();
    });
    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);
    body.appendChild(row);
  });
}

function saveToday() {
  const result = calculate();
  if (!result) return;
  const records = getRecords();
  const existingIndex = records.findIndex((record) => record.date === result.date);
  const record = { ...result, savedAt: new Date().toISOString() };

  if (existingIndex >= 0) records[existingIndex] = record;
  else records.push(record);

  setRecords(records);
  renderHistory();
  $("formMessage").textContent = "Record saved on this device.";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeIcon").textContent = theme === "dark" ? "☀" : "☾";
  $("themeToggle").setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem(THEME_KEY, theme);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculate();
});

$("saveRecord").addEventListener("click", saveToday);

$("clearHistory").addEventListener("click", () => {
  if (!getRecords().length) return;
  if (confirm("Delete all saved workday records from this browser?")) {
    setRecords([]);
    renderHistory();
  }
});

$("themeToggle").addEventListener("click", () => {
  const current = document.documentElement.dataset.theme || "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

$("workDate").value = localDateString();
const savedTheme = localStorage.getItem(THEME_KEY);
applyTheme(savedTheme === "dark" ? "dark" : "light");
updateClock();
renderHistory();
calculate();
setInterval(() => {
  updateClock();
  // Refresh the leaving-time estimate as the clock advances.
  if (latestCalculation) calculate();
}, 1000);
