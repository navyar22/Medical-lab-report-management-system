const initialReports = [
  { id: "LAB-101", patient: "Aarav Sharma", category: "CBC", turnaround: 3, status: "Delivered", uiCheck: "Verified" },
  { id: "LAB-102", patient: "Priya Nair", category: "Lipid Panel", turnaround: 6, status: "Verified", uiCheck: "Verified" },
  { id: "LAB-103", patient: "Rohan Verma", category: "Blood Sugar", turnaround: 2, status: "Delivered", uiCheck: "Verified" },
  { id: "LAB-104", patient: "Sneha Kulkarni", category: "Thyroid", turnaround: 8, status: "Pending", uiCheck: "Verified" },
  { id: "LAB-105", patient: "Karthik Menon", category: "CBC", turnaround: 4, status: "Verified", uiCheck: "Verified" },
  { id: "LAB-106", patient: "Ananya Iyer", category: "Blood Sugar", turnaround: 2, status: "Delivered", uiCheck: "Verified" },
  { id: "LAB-107", patient: "Vikram Rao", category: "Lipid Panel", turnaround: 7, status: "Pending", uiCheck: "Verified" },
  { id: "LAB-108", patient: "Meera Joshi", category: "Thyroid", turnaround: 5, status: "Delivered", uiCheck: "Verified" }
];

const seleniumSuite = [
  { id: "TC-01", flow: "Portal Home Load & Summary KPI Render", env: "Docker Chrome (Headless)", time: "0.42s", result: "PASS" },
  { id: "TC-02", flow: "Filter Lab Reports by Category (CBC)", env: "Docker Chrome (Headless)", time: "0.38s", result: "PASS" },
  { id: "TC-03", flow: "Submit New Diagnostic Sample Form", env: "Docker Chrome (Headless)", time: "0.61s", result: "PASS" },
  { id: "TC-04", flow: "Verify Chart.js Category & Status Canvases", env: "Docker Chrome (Headless)", time: "0.29s", result: "PASS" }
];

let reports = [...initialReports];
let categoryChartInstance = null;
let statusChartInstance = null;

function statusPillClass(status) {
  if (status === "Pending") return "pill pill-pending";
  if (status === "Verified") return "pill pill-verified";
  return "pill pill-delivered";
}

function renderKPIs() {
  const total = reports.length;
  const pending = reports.filter(r => r.status === "Pending").length;
  const completed = reports.filter(r => r.status === "Verified" || r.status === "Delivered").length;
  const avgTurnaround = total
    ? (reports.reduce((acc, r) => acc + Number(r.turnaround), 0) / total).toFixed(1)
    : "0.0";

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiPending").textContent = pending;
  document.getElementById("kpiCompleted").textContent = completed;
  document.getElementById("kpiTurnaround").textContent = `${avgTurnaround} hrs`;
}

function renderReportsTable() {
  const catFilter = document.getElementById("filterCategory").value;
  const statusFilter = document.getElementById("filterStatus").value;
  const tbody = document.getElementById("reportsTbody");
  tbody.innerHTML = "";

  const filtered = reports.filter(r => {
    const matchCat = catFilter === "ALL" || r.category === catFilter;
    const matchStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchCat && matchStatus;
  });

  filtered.forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.id}</strong></td>
      <td>${item.patient}</td>
      <td>${item.category}</td>
      <td>${item.turnaround} hrs</td>
      <td><span class="${statusPillClass(item.status)}">${item.status}</span></td>
      <td><span class="pill pill-pass">${item.uiCheck}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderSeleniumTable() {
  const tbody = document.getElementById("seleniumTbody");
  tbody.innerHTML = "";
  seleniumSuite.forEach(tc => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${tc.id}</strong></td>
      <td>${tc.flow}</td>
      <td>${tc.env}</td>
      <td>${tc.time}</td>
      <td><span class="pill pill-pass">${tc.result}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCharts() {
  const categories = ["CBC", "Lipid Panel", "Blood Sugar", "Thyroid"];
  const catCounts = categories.map(cat => reports.filter(r => r.category === cat).length);

  const statuses = ["Pending", "Verified", "Delivered"];
  const statusCounts = statuses.map(st => reports.filter(r => r.status === st).length);

  const catCtx = document.getElementById("categoryChart").getContext("2d");
  if (categoryChartInstance) categoryChartInstance.destroy();
  categoryChartInstance = new Chart(catCtx, {
    type: "bar",
    data: {
      labels: categories,
      datasets: [{
        label: "Number of Lab Tests",
        data: catCounts,
        backgroundColor: ["#2563eb", "#0d9488", "#d97706", "#7c3aed"],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });

  const statusCtx = document.getElementById("statusChart").getContext("2d");
  if (statusChartInstance) statusChartInstance.destroy();
  statusChartInstance = new Chart(statusCtx, {
    type: "doughnut",
    data: {
      labels: statuses,
      datasets: [{
        data: statusCounts,
        backgroundColor: ["#f59e0b", "#3b82f6", "#10b981"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } }
    }
  });
}

function refreshDashboard() {
  renderKPIs();
  renderReportsTable();
  renderCharts();
}

document.getElementById("filterCategory").addEventListener("change", renderReportsTable);
document.getElementById("filterStatus").addEventListener("change", renderReportsTable);

document.getElementById("addReportForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const id = document.getElementById("sampleId").value.trim();
  const patient = document.getElementById("patientName").value.trim();
  const category = document.getElementById("testCategory").value;
  const turnaround = Number(document.getElementById("turnaroundHrs").value);
  const status = document.getElementById("reportStatus").value;

  if (!id || !patient) return;

  reports.unshift({
    id,
    patient,
    category,
    turnaround,
    status,
    uiCheck: "Verified"
  });

  this.reset();
  document.getElementById("turnaroundHrs").value = 4;
  refreshDashboard();
});

renderSeleniumTable();
refreshDashboard();
