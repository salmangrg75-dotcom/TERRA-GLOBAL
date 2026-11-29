
"use strict";

const STORAGE_KEY = "terra_global_v1";

const defaultData = {
  guards: [],
  reports: [],
  visitors: [],
  vehicles: [],
  attendance: [],
  patrols: [],
  incidents: [],
  settings: {
    language: "English"
  }
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultData, ...JSON.parse(saved) } : structuredClone(defaultData);
  } catch (error) {
    console.error("Could not load TERRA data:", error);
    return structuredClone(defaultData);
  }
}

let terraData = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(terraData));
  updateDashboard();
}

function updateDashboard() {
  const guardCount = document.getElementById("guardCount");
  const reportCount = document.getElementById("reportCount");

  if (guardCount) guardCount.textContent = terraData.guards.length;
  if (reportCount) reportCount.textContent = terraData.reports.length;
}

const moduleNames = {
  company: "Company Registration",
  admin: "Admin Login",
  supervisor: "Supervisor Login",
  guard: "Guard Login",
  guards: "Guard Management",
  attendance: "Attendance & Shifts",
  patrol: "Patrol & QR Checkpoints",
  reports: "Daily Duty Reports",
  incidents: "Incident Reports",
  visitors: "Visitor Management",
  vehicles: "Vehicle Register",
  evidence: "Photo & Video Evidence",
  roster: "Duty Roster",
  leave: "Leave & Overtime",
  messages: "Messages & Notices",
  branches: "Branch & Site Management",
  equipment: "Equipment & Key Register",
  exports: "Reports & Exports",
  settings: "Settings & Languages"
};

function openModule(page) {
  const content = document.getElementById("pageContent");
  const title = moduleNames[page] || "TERRA GLOBAL";

  if (!content) return;

  content.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = title;

  const message = document.createElement("p");
  message.textContent = "This module is planned for the next development stage.";

  content.append(heading, message);
  content.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openModule(button.dataset.page);
  });
});

const menuButton = document.getElementById("menuButton");

if (menuButton) {
  menuButton.addEventListener("click", () => {
    document.querySelector(".modules")?.scrollIntoView({
      behavior: "smooth"
    });
  });
}

updateDashboard();

console.log("TERRA GLOBAL initialized successfully.");
