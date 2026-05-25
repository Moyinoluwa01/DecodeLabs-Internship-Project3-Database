/* ═════════════════════════════════════════════════════════
   server.js
   DecodeLabs Full Stack Internship — Project 3
   Database Integration with MySQL (XAMPP)
═════════════════════════════════════════════════════════ */

require("dotenv").config(); /* load .env FIRST */

var express      = require("express");
var cors         = require("cors");
var errorHandler = require("./middleware/errorHandler");
var userRoutes   = require("./routes/userRoutes");
var postRoutes   = require("./routes/postRoutes");

var app  = express();
var PORT = process.env.PORT || 3000;

/* ─── MIDDLEWARE ────────────────────────────────────────── */
app.use(cors());
app.use(express.json());

/* ─── DB CONNECTION (triggered by requiring config/db.js) ── */
require("./config/db"); /* connects on startup, logs result */

/* ─── HEALTH CHECK ──────────────────────────────────────── */
app.get("/api", function(req, res) {
  res.status(200).json({
    success:  true,
    status:   200,
    message:  "DecodeLabs Project 3 — MySQL Database Integration",
    database: "MySQL via XAMPP (mysql2 driver)",
    version:  "1.0.0",
    endpoints: {
      users: {
        "GET    /api/users":           "Get all users (?role= filter)",
        "GET    /api/users/:id":       "Get one user",
        "GET    /api/users/:id/posts": "Get all posts by a user",
        "POST   /api/users":           "Create a user",
        "PUT    /api/users/:id":       "Update a user",
        "DELETE /api/users/:id":       "Delete a user (cascades to posts)"
      },
      posts: {
        "GET    /api/posts":     "Get all posts (with author info)",
        "GET    /api/posts/:id": "Get one post",
        "POST   /api/posts":     "Create a post",
        "PUT    /api/posts/:id": "Update a post",
        "DELETE /api/posts/:id": "Delete a post"
      }
    }
  });
});

/* ─── ROUTES ────────────────────────────────────────────── */
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);

/* ─── ERROR HANDLERS (always last) ─────────────────────── */
app.use(errorHandler.notFound);
app.use(errorHandler.errorHandler);

/* ─── START ─────────────────────────────────────────────── */
app.listen(PORT, function() {
  console.log("╔══════════════════════════════════════════════════╗");
  console.log("║  DecodeLabs Project 3 — MySQL Integration        ║");
  console.log("║  Server:   http://localhost:" + PORT + "                ║");
  console.log("║  Database: decodelabs_db (XAMPP MySQL)           ║");
  console.log("║  GET /api to see all endpoints                   ║");
  console.log("╚══════════════════════════════════════════════════╝");
});

module.exports = app;
