
const API = "http://localhost:5000/api/auth";
const REPORTS_API = "http://localhost:5000/api/reports";

// Get logged-in user
const storedUser = JSON.parse(localStorage.getItem("esumbong_user") || "null");

if (!storedUser || !storedUser.name) {
  window.location.href = "index.html";
}

const username = storedUser.name;

// Profile elements
const usernameField = document.getElementById("username");
const fullNameField = document.getElementById("fullName");
const emailField = document.getElementById("email");
const profileForm = document.getElementById("profileForm");
const profileMessage = document.getElementById("profileMessage");

// Report elements
const myReportsContainer = document.getElementById("myReports");

// Escape HTML to safely display report data
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// LOAD PROFILE
async function loadProfile() {
  try {
    const response = await fetch(
      `${API}/profile?username=${encodeURIComponent(username)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load profile.");
    }

    usernameField.value = data.username || username;
    fullNameField.value = data.fullName || "";
    emailField.value = data.email || "";

  } catch (error) {
    profileMessage.textContent = error.message;
  }
}

// SAVE PROFILE
profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const saveBtn = document.getElementById("saveBtn");
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  try {
    const response = await fetch(`${API}/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: username,
        fullName: fullNameField.value.trim(),
        email: emailField.value.trim()
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save profile.");
    }

    profileMessage.textContent = "Profile updated successfully!";

  } catch (error) {
    profileMessage.textContent = error.message;
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Changes";
  }
});

// LOAD MY REPORTS
async function loadMyReports() {
  try {
    myReportsContainer.innerHTML = "<p>Loading your reports...</p>";

    const response = await fetch(
      `${REPORTS_API}/my/${encodeURIComponent(username)}`
    );

    const reports = await response.json();

    if (!response.ok) {
      throw new Error(reports.message || "Unable to load reports.");
    }

    // REAL STATISTICS FROM MONGODB
    const total = reports.length;
    const pending = reports.filter(r => r.status === "Pending").length;
    const reviewing = reports.filter(r => r.status === "Reviewing").length;
    const resolved = reports.filter(r => r.status === "Resolved").length;

    document.getElementById("totalReports").textContent = total;
    document.getElementById("pendingReports").textContent = pending;
    document.getElementById("reviewingReports").textContent = reviewing;
    document.getElementById("resolvedReports").textContent = resolved;

    // EMPTY STATE
    if (reports.length === 0) {
      myReportsContainer.innerHTML = `
        <div class="empty">
          <p>You haven't submitted any reports yet.</p>
        </div>
      `;
      return;
    }

    // DISPLAY ACTUAL REPORTS
    myReportsContainer.innerHTML = reports.map(report => `
      <article class="dashboard-report-card">

        <div class="dashboard-report-top">
          <span class="dashboard-status ${esc(report.status)}">
            ${esc(report.status)}
          </span>

          <span class="dashboard-ref">
            #${esc(report.ref)}
          </span>
        </div>

        <h3>${esc(report.category)}</h3>

        <p class="dashboard-location">
          ${esc(report.location)}
        </p>

        <p class="dashboard-description">
          ${esc(report.text)}
        </p>

        ${report.img ? `
          <img
            src="${esc(report.img)}"
            alt="Report attachment"
            class="dashboard-report-image"
          >
        ` : ""}

        <p class="dashboard-date">
          Submitted: ${
            report.date
              ? esc(new Date(report.date).toLocaleString())
              : "Date unavailable"
          }
        </p>

      </article>
    `).join("");

  } catch (error) {
    myReportsContainer.innerHTML = `
      <p class="dashboard-error">
        ${esc(error.message)}
      </p>
    `;
  }
}

// INITIALIZE DASHBOARD
loadProfile();
loadMyReports();
