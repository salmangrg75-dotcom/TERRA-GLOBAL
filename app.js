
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
terraData.admins ||= [];

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(terraData));
  updateDashboard();
}

function makeElement(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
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

function addField(form, labelText, name, type = "text", required = true) {
  const group = document.createElement("div");
  group.style.margin = "14px 0";

  const label = makeElement("label", labelText);
  label.style.display = "block";
  label.style.fontWeight = "bold";
  label.style.marginBottom = "6px";

  const input = document.createElement("input");
  input.name = name;
  input.type = type;
  input.required = required;
  input.style.width = "100%";
  input.style.padding = "13px";
  input.style.border = "1px solid #ccc";
  input.style.borderRadius = "8px";

  group.append(label, input);
  form.appendChild(group);
  return input;
}

function addButton(form, text) {
  const button = makeElement("button", text);
  button.type = "submit";
  button.style.background = "#1769aa";
  button.style.color = "white";
  button.style.padding = "14px";
  button.style.border = "0";
  button.style.borderRadius = "8px";
  button.style.width = "100%";
  button.style.fontWeight = "bold";
  form.appendChild(button);
  return button;
}

function showMessage(element, text, success = true) {
  element.textContent = text;
  element.style.color = success ? "green" : "red";
  element.style.marginTop = "12px";
}

function openCompanyRegistration(content) {
  content.replaceChildren();
  content.appendChild(makeElement("h2", "🏢 Company Registration"));

  const form = document.createElement("form");
  const name = addField(form, "Company Name", "name");
  const country = addField(form, "Country", "country");
  const email = addField(form, "Company Email", "email", "email");
  const phone = addField(form, "Phone Number", "phone", "tel");

  addButton(form, "Register Company");

  const message = makeElement("p", "");
  const list = document.createElement("div");

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (terraData.companies.some(
      c => c.email.toLowerCase() === email.value.trim().toLowerCase()
    )) {
      showMessage(message, "This email is already registered.", false);
      return;
    }

    terraData.companies.push({
      id: crypto.randomUUID(),
      name: name.value.trim(),
      country: country.value.trim(),
      email: email.value.trim(),
      phone: phone.value.trim()
    });

    saveData();
    form.reset();
    showMessage(message, "Company Registration Successful!");
    renderCompanies();
  });

  function renderCompanies() {
    list.replaceChildren();
    terraData.companies.forEach(c => {
      const card = makeElement("div", "");
      card.style.padding = "12px";
      card.style.border = "1px solid #ddd";
      card.style.borderRadius = "8px";
      card.style.marginTop = "10px";

      card.append(
        makeElement("h3", c.name),
        makeElement("p", "Country: " + c.country),
        makeElement("p", "Email: " + c.email),
        makeElement("p", "Phone: " + c.phone)
      );
      list.appendChild(card);
    });
  }

  content.append(form, message, makeElement("h3", "Registered Companies"), list);
  renderCompanies();
}

function openAdmin(content) {
  content.replaceChildren();
  content.appendChild(makeElement("h2", "🔐 Admin Account"));

  const form = document.createElement("form");
  const companySelect = document.createElement("select");
  companySelect.name = "company";
  companySelect.required = true;
  companySelect.style.width = "100%";
  companySelect.style.padding = "13px";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select Company";
  companySelect.appendChild(placeholder);

  terraData.companies.forEach(company => {
    const option = document.createElement("option");
    option.value = company.id;
    option.textContent = company.name;
    companySelect.appendChild(option);
  });

  const group = document.createElement("div");
  group.style.margin = "14px 0";
  group.append(
    makeElement("label", "Company"),
    companySelect
  );
  form.appendChild(group);

  const name = addField(form, "Admin Full Name", "name");
  const email = addField(form, "Admin Email", "email", "email");
  const password = addField(form, "Create Password", "password", "password");
  password.minLength = 8;

  addButton(form, "Create Admin Account");

  const message = makeElement("p", "");

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!companySelect.value) {
      showMessage(message, "Please register and select a company.", false);
      return;
    }

    const exists = terraData.admins.some(
      a => a.companyId === companySelect.value &&
           a.email.toLowerCase() === email.value.trim().toLowerCase()
    );

    if (exists) {
      showMessage(message, "Admin account already exists.", false);
      return;
    }

    const passwordHash = await hashPassword(password.value);

    terraData.admins.push({
      id: crypto.randomUUID(),
      companyId: companySelect.value,
      name: name.value.trim(),
      email: email.value.trim(),
      passwordHash
    });

    saveData();
    form.reset();
    showMessage(message, "Admin account created successfully!");
  });

  content.append(form, message);

  const loginButton = makeElement("button", "Already registered? Admin Login");
  loginButton.type = "button";
  loginButton.style.marginTop = "15px";
  loginButton.addEventListener("click", () => openAdminLogin(content));
  content.appendChild(loginButton);
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

function openAdminLogin(content) {
  content.replaceChildren();
  content.appendChild(makeElement("h2", "🔐 Admin Login"));

  const form = document.createElement("form");
  const email = addField(form, "Admin Email", "email", "email");
  const password = addField(form, "Password", "password", "password");

  addButton(form, "Login");

  const message = makeElement("p", "");

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const passwordHash = await hashPassword(password.value);

    const admin = terraData.admins.find(a =>
      a.email.toLowerCase() === email.value.trim().toLowerCase() &&
      a.passwordHash === passwordHash
    );

    if (!admin) {
      showMessage(message, "Incorrect email or password.", false);
      return;
    }

    showAdminDashboard(content, admin);
  });

  content.append(form, message);

  const createButton = makeElement("button", "Create New Admin Account");
  createButton.type = "button";
  createButton.style.marginTop = "15px";
  createButton.addEventListener("click", () => openAdmin(content));
  content.appendChild(createButton);
}

function showAdminDashboard(content, admin) {
  content.replaceChildren();
  content.append(
    makeElement("h2", "Welcome, " + admin.name),
    makeElement("p", "Admin Dashboard"),
    makeElement("p", "Company ID: " + admin.companyId),
    makeElement("p", "Registered Guards: " + terraData.guards.length),
    makeElement("p", "Daily Reports: " + terraData.reports.length)
  );

  const logout = makeElement("button", "Logout");
  logout.type = "button";
  logout.addEventListener("click", () => openAdminLogin(content));
  content.appendChild(logout);
}

function openModule(page) {
  const content = document.getElementById("pageContent");
  if (!content) return;

  if (page === "company") return openCompanyRegistration(content);
  if (page === "admin") return openAdminLogin(content);

  content.replaceChildren();
  content.appendChild(makeElement("h2", moduleNames[page] || "TERRA GLOBAL"));
  content.appendChild(makeElement("p", "This module is coming in the next development stage."));
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => openModule(button.dataset.page));
});

document.getElementById("menuButton")?.addEventListener("click", () => {
  document.querySelector(".modules")?.scrollIntoView({ behavior: "smooth" });
});

updateDashboard();
console.log("TERRA GLOBAL ready.");
