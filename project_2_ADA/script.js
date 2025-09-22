// --- CONFIG ---
- const API_BASE = "http://localhost:5000"; // your server.cjs port
+ const API_BASE = "http://localhost:3000"; // match server.cjs (PORT = 3000)


// Helpers
const $ = (sel) => document.querySelector(sel);
const html = (strings, ...vals) =>
  strings.reduce((acc, s, i) => acc + s + (vals[i] ?? ""), "");

// Fee structure for challan calculation
const feeData = {
  "Playgroup": { tuition: 12000, admission: 20000 },
  "Nursery": { tuition: 13000, admission: 22000 },
  "Kindergarten": { tuition: 14000, admission: 23000 },
  "Grade 1": { tuition: 15000, admission: 25000 },
  "Grade 2": { tuition: 15000, admission: 25000 },
  "Grade 3": { tuition: 18000, admission: 30000 },
  "Grade 4": { tuition: 18000, admission: 30000 },
  "Grade 5": { tuition: 18000, admission: 30000 },
  "Grade 6": { tuition: 22000, admission: 35000 },
  "Grade 7": { tuition: 22000, admission: 35000 },
  "Grade 8": { tuition: 22000, admission: 35000 },
  "Grade 9": { tuition: 25000, admission: 40000 },
  "Grade 10": { tuition: 25000, admission: 40000 },
  "O-Levels": { tuition: 30000, admission: 50000 },
  "A-Levels": { tuition: 35000, admission: 55000 },
};

// Attach once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  wireAdmissionForm();
  wireChallanForm();
  wireContactForm();
  // Optional: auto-load lists if containers exist
  if (document.getElementById("applicationsList")) loadApplications();
  if (document.getElementById("challanTable")) loadChallans();
});

// -------- Registration (/apply) ----------
function wireAdmissionForm() {
  const form = document.getElementById("admissionForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      studentName: $("#studentName").value.trim(),
      parentName: $("#parentName").value.trim(),
      email: $("#email").value.trim(),
      phone: $("#phone").value.trim(),
      grade: $("#grade").value,
      previousSchool: $("#previousSchool").value.trim(),
      message: $("#message").value.trim(),
    };

    try {
      const res = await fetch(`${API_BASE}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Submission failed");

      alert(data.message || "Application submitted!");
      if (typeof loadApplications === "function") loadApplications();
      form.reset();
    } catch (err) {
      console.error("Apply error:", err);
      alert("Server error while submitting application.");
    }
  });
}

async function loadApplications() {
  try {
    const res = await fetch(`${API_BASE}/applications`);
    const rows = await res.json();

    const box = document.getElementById("applicationsList");
    if (!box) return;

    if (!Array.isArray(rows) || rows.length === 0) {
      box.innerHTML = "<p>No applications yet.</p>";
      return;
    }

    box.innerHTML = rows
      .map(
        (r) => html`<div class="app-item">
          <strong>${r.studentName || "-"}</strong>
          <div>Email: ${r.email || "-"}</div>
          <div>Phone: ${r.phone || "-"}</div>
          <div>Grade: ${r.grade || "-"}</div>
          <div>Submitted: ${r.created_at || "-"}</div>
        </div>`
      )
      .join("");
  } catch (e) {
    console.error("Fetch applications failed:", e);
  }
}

// -------- Challans (/challans) ----------
function wireChallanForm() {
  const form = document.getElementById("challanForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const grade = $("#grade").value.trim();
    const feeType = $("#feeType").value;

    // Calculate amount
    let amount = 0;
    if (feeType === "Tuition") amount = feeData[grade]?.tuition || 0;
    else if (feeType === "Admission") amount = feeData[grade]?.admission || 0;
    else if (feeType === "Exam") amount = 2000;
    else amount = 1000;

    const payload = {
      studentName: $("#studentName").value.trim(),
      rollNo: $("#rollNo").value.trim(),
      grade,
      feeType,
      amount,
    };

    try {
      const res = await fetch(`${API_BASE}/challans`, {   // ✅ plural
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save challan");

      alert(data.message || "Challan saved!");
      await loadChallans();
      form.reset();
    } catch (err) {
      console.error("Challan error:", err);
      alert("Server error while saving challan.");
    }
  });
}

async function loadChallans() {
  const table = document.getElementById("challanTable");
  if (!table) return;

  try {
    const res = await fetch(`${API_BASE}/challans`);   // ✅ plural
    const rows = await res.json();
    const tbody = table.querySelector("tbody");
    tbody.innerHTML = "";

    if (!Array.isArray(rows) || rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7">No challans yet.</td></tr>`;
      return;
    }

    rows.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.id}</td>
        <td>${r.studentName}</td>
        <td>${r.rollNo}</td>
        <td>${r.grade}</td>
        <td>${r.feeType}</td>
        <td>PKR ${r.amount || 0}</td>
        <td>${r.created_at || "-"}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    console.error("Fetch challans failed:", e);
  }
}

// Print challans
window.printChallans = function () {
  window.print();
};


// -------- Contact (/contact) ----------
function wireContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      full_name: $("#full_name").value.trim(),
      email: $("#contact_email").value.trim(),
      phone: $("#contact_phone").value.trim(),
      subject: $("#contact_subject").value.trim(),
      message: $("#contact_message").value.trim(),
    };

    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");

      alert("Message sent successfully!");
      form.reset();
    } catch (err) {
      console.error("Contact error:", err);
      alert("Server error while sending message.");
    }
  });
}
