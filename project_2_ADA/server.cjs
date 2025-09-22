// server.cjs
console.log(">>> server.cjs is running!");

const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000; // keep 3000 to match frontend

// Middlewares
app.use(cors());
app.use(express.json());

// Resolve absolute path of SQLite file
const dbPath = path.resolve("school.db");
console.log("Database location:", dbPath);

// Connect to SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Database error: ", err.message);
  } else {
    console.log("✅ Connected to SQLite database.");
  }
});

/* ---------------- APPLICATIONS TABLE ---------------- */
db.run(`CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  studentName TEXT,
  parentName TEXT,
  email TEXT,
  phone TEXT,
  grade TEXT,
  previousSchool TEXT,
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// Save application
app.post("/apply", (req, res) => {
  const { studentName, parentName, email, phone, grade, previousSchool, message } = req.body;

  db.run(
    `INSERT INTO applications (studentName, parentName, email, phone, grade, previousSchool, message)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [studentName, parentName, email, phone, grade, previousSchool, message],
    function (err) {
      if (err) {
        console.error("❌ DB Insert Error (applications): ", err.message);
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "✅ Application submitted successfully!", id: this.lastID });
    }
  );
});

// Fetch applications
app.get("/applications", (req, res) => {
  db.all("SELECT * FROM applications ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      console.error("❌ DB Fetch Error (applications):", err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

/* ---------------- CHALLANS TABLE ---------------- */
db.run(`CREATE TABLE IF NOT EXISTS challans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  studentName TEXT NOT NULL,
  rollNo TEXT NOT NULL,
  grade TEXT NOT NULL,
  feeType TEXT NOT NULL,
  amount REAL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// Save challan
app.post("/challans", (req, res) => {
  const { studentName, rollNo, grade, feeType, amount } = req.body;

  if (!studentName || !rollNo || !grade || !feeType) {
    return res.status(400).json({ message: "❌ Please fill all required fields" });
  }

  db.run(
    "INSERT INTO challans (studentName, rollNo, grade, feeType, amount) VALUES (?, ?, ?, ?, ?)",
    [studentName, rollNo, grade, feeType, amount || 0],
    function (err) {
      if (err) {
        console.error("❌ DB Insert Error (challans):", err.message);
        return res.status(500).json({ message: err.message });
      }
      res.json({ message: "✅ Challan saved successfully!", id: this.lastID });
    }
  );
});

// Fetch challans
app.get("/challans", (req, res) => {
  db.all("SELECT * FROM challans ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      console.error("❌ DB Fetch Error (challans):", err.message);
      return res.status(500).json({ message: err.message });
    }
    res.json(rows);
  });
});

// payment proof submission (for bank transfer)
const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// Bank transfer submission (manual verification)
app.post("/bank-payment", (req, res) => {
  const { transactionId } = req.body;
  console.log("New Bank Transfer:", transactionId);

  // Save transactionId in DB for admin to verify later
  res.json({ message: "Bank transfer submitted for verification." });
});

app.listen(3000, () => console.log("Server running on port 3000"));


/* ---------------- CONTACT MESSAGES TABLE ---------------- */
db.run(`CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  subject TEXT,
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// Save contact message
app.post("/contact", (req, res) => {
  const { full_name, email, phone, subject, message } = req.body;

  db.run(
    `INSERT INTO contact_messages (full_name, email, phone, subject, message)
     VALUES (?, ?, ?, ?, ?)`,
    [full_name, email, phone, subject, message],
    function (err) {
      if (err) {
        console.error("❌ DB Insert Error (contact):", err.message);
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, id: this.lastID });
    }
  );
});

// Fetch contact messages
app.get("/contact", (req, res) => {
  db.all("SELECT * FROM contact_messages ORDER BY created_at DESC", [], (err, rows) => {
    if (err) {
      console.error("❌ DB Fetch Error (contact):", err.message);
      return res.status(500).json({ message: err.message });
    }
    res.json(rows);
  });
});

/* ---------------- START SERVER ---------------- */
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
