/* ─────────────────────────────────────────────────────────
   config/db.js
   THE BRIDGE — Connects Node.js to your XAMPP MySQL database.

   We use a CONNECTION POOL instead of a single connection.
   A pool keeps several connections open and reuses them —
   much faster than opening a new connection every request.

   mysql2 uses PARAMETERIZED QUERIES automatically when you
   pass values as an array — this prevents SQL Injection.
   Exactly what the PDF's "Neutralizing Attacks" slide shows.
───────────────────────────────────────────────────────── */

var mysql  = require("mysql2");

/* Create the connection pool using .env values */
var pool = mysql.createPool({
  host:     process.env.DB_HOST     || "localhost",
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME     || "decodelabs_db",

  /* Pool settings */
  waitForConnections: true,
  connectionLimit:    10,   /* max 10 simultaneous connections */
  queueLimit:         0
});

/* Test the connection when the server starts */
pool.getConnection(function(err, connection) {
  if (err) {
    console.error("❌ MySQL Connection Failed:", err.message);
    console.error("   Make sure XAMPP MySQL is running!");
    process.exit(1);
  }
  console.log("✅ MySQL Connected! (XAMPP)");
  connection.release(); /* release back to pool */
});

/*
  We export the PROMISE version of the pool.
  This lets us use .then() / .catch() instead of callbacks —
  same style as the rest of the project.
*/
module.exports = pool.promise();
