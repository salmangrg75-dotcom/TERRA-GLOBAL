
"use strict";

const STORAGE_KEY = "terra_global_v1";

let terraData;

try {
  terraData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch {
  terraData = {};
}

terraData.companies ||= [];
terraData.guards ||= [];
terraData.reports ||= [];

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(terraData));
  updateDashboard();
}

const moduleNames = {
  company: "Company Registration",
  admin: "Admin Login",
  supervisor: "Supervisor Login",
  guard: "Security Guard Login",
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

function updateDashboard() {
  const guards = document.getElementById("guardCount");
  const reports = document.getElementById("reportCount");

  if (guards) guards.textContent = terraData.guards.length;
  if (reports) reports.textContent = terraData.reports.length;
}

function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function openCompanyRegistration(content) {
  content.replaceChildren();

  content.appendChild(
    makeElement("h2", "🏢 Company Registration")
  );

  content.appendChild(
    makeElement("p", "Register your security company.")
  );

  const form = document.createElement("form");
  form.id = "companyForm";

  const fields = [
    ["Company Name", "companyName", "text"],
    ["Country", "country", "text"],
    ["Company Email", "email", "email"],
    ["Phone Number", "phone", "tel"]
  ];

  fields.forEach(([labelText, name, type]) => {
    const group = document.createElement("div");
    group.style.margin = "15px 0";

    const label = makeElement("label", labelText);
    label.style.display = "block";
    label.style.fontWeight = "bold";
    label.style.marginBottom = "6px";

    const input = document.createElement("input");
    input.name = name;
    input.type = type;
    input.required = true;
    input.style.width = "100%";
    input.style.padding = "13px";
    input.style.border = "1px solid #ccc";
    input.style.borderRadius = "8px";

    if (name === "email") input.placeholder = "company@example.com";

    group.append(label, input);
    form.appendChild(group);
  });

  const button = makeElement("button", "Register Company");
  button.type = "submit";
  button.style.background = "#1769aa";
  button.style.color = "white";
  button.style.padding = "14px 20px";
  button.style.border = "0";
  button.style.borderRadius = "8px";
  button.style.fontWeight = "bold";
  button.style.width = "100%";

  form.appendChild(button);

  const message = makeElement("p", "");
  message.id = "companyMessage";
  message.style.marginTop = "15px";

  content.append(form, message);

  const savedHeading = makeElement("h3", "Registered Companies");
  savedHeading.style.marginTop = "25px";
  content.appendChild(savedHeading);

  const companyList = document.createElement("div");
  content.appendChild(companyList);

  function showCompanies() {
    companyList.replaceChildren();

    if (!terraData.companies.length) {
      companyList.appendChild(
        makeElement("p", "No companies registered yet.")
      );
      return;
    }

    terraData.companies.forEach(company => {
      const card = document.createElement("div");
      card.style.padding = "12px";
      card.style.marginTop = "10px";
      card.style.border = "1px solid #ddd";
      card.style.borderRadius = "8px";

      card.append(
        makeElement("h3", company.name),
        makeElement("p", "Country: " + company.country),
        makeElement("p", "Email: " + company.email),
        makeElement("p", "Phone: " + company.phone)
      );

      companyList.appendChild(card);
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const data = new FormData(form);

    const company = {
      id: crypto.randomUUID(),
      name: data.get("companyName").trim(),
      country: data.get("country").trim(),
      email: data.get("email").trim(),
      phone: data.get("phone").trim(),
      createdAt: new Date().toISOString()
    };

    if (terraData.companies.some(
      item => item.email.toLowerCase() === company.email.toLowerCase()
    )) {
      message.textContent = "This company email is already registered.";
      return;
    }

    terraData.companies.push(company);
    saveData();

    message.textContent = "Company saved successfully!";
    message.style.color = "green";

    form.reset();
    showCompanies();
  });

  showCompanies();
}

function openModule(page) {
  const content = document.getElementById("pageContent");
  if (!content) return;

  if (page === "company") {
    openCompanyRegistration(content);
    content.scrollIntoView({ behavior: "smooth" });
    return;
  }

  content.replaceChildren();

  content.appendChild(
    makeElement("h2", moduleNames[page] || "TERRA GLOBAL")
  );

  content.appendChild(
    makeElement("p", "This module will be developed in the next stage.")
  );

  content.scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openModule(button.dataset.page);
  });
});

document.getElementById("menuButton")?.addEventListener("click", () => {
  document.querySelector(".modules")?.scrollIntoView({
    behavior: "smooth"
  });
});

updateDashboard();

console.log("TERRA GLOBAL is ready.");
    
