const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("school.db");

db.run("DROP TABLE IF EXISTS challans", (err) => {
  if (err) console.error("❌ Error:", err.message);
  else console.log("✅ Dropped table 'challans'");
  db.close();
});
