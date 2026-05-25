/* ─────────────────────────────────────────────────────────
   controllers/userController.js
   CRUD operations mapped to SQL — exactly as the PDF shows:

   CREATE  →  POST   →  INSERT INTO users ...
   READ    →  GET    →  SELECT * FROM users ...
   UPDATE  →  PUT    →  UPDATE users SET ...
   DELETE  →  DELETE →  DELETE FROM users ...

   SECURITY: Every query uses ? placeholders (parameterized).
   Values are passed as an array — mysql2 handles escaping.
   This makes SQL injection IMPOSSIBLE.
   (The "Neutralizing Attacks" slide from the PDF)
───────────────────────────────────────────────────────── */

var db = require("../config/db");

/* ── READ ALL — GET /api/users ──────────────────────────────
   SQL: SELECT * FROM users
   Optional filter: GET /api/users?role=intern
   SQL: SELECT * FROM users WHERE role = ?
──────────────────────────────────────────────────────────── */
function getAllUsers(req, res) {
  var sql    = "SELECT * FROM users";
  var params = [];

  /* If role query param exists, filter by it */
  if (req.query.role) {
    sql    = "SELECT * FROM users WHERE role = ?";
    params = [req.query.role];
  }

  db.query(sql, params)
    .then(function(result) {
      var rows = result[0]; /* mysql2 returns [rows, fields] */
      res.status(200).json({
        success: true,
        status:  200,
        count:   rows.length,
        data:    rows
      });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── READ ONE — GET /api/users/:id ─────────────────────────
   SQL: SELECT * FROM users WHERE id = ?
   The ? is replaced safely by mysql2 — NOT by string concat
──────────────────────────────────────────────────────────── */
function getUserById(req, res) {
  var sql = "SELECT * FROM users WHERE id = ?";

  db.query(sql, [req.params.id])
    .then(function(result) {
      var rows = result[0];

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          status:  404,
          error:   "Not Found",
          message: "User with id " + req.params.id + " does not exist."
        });
      }

      res.status(200).json({ success: true, status: 200, data: rows[0] });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── READ USER'S POSTS — GET /api/users/:id/posts ───────────
   SQL JOIN: get all posts AND the user's name/email in one query
   This is the One-to-Many relationship from the PDF.
──────────────────────────────────────────────────────────── */
function getUserPosts(req, res) {
  /* First check the user exists */
  db.query("SELECT * FROM users WHERE id = ?", [req.params.id])
    .then(function(result) {
      var users = result[0];

      if (users.length === 0) {
        return res.status(404).json({
          success: false, status: 404,
          error: "Not Found",
          message: "User with id " + req.params.id + " does not exist."
        });
      }

      /* Get all posts for this user */
      var sql = "SELECT posts.*, users.name AS author_name, users.email AS author_email " +
                "FROM posts " +
                "JOIN users ON posts.user_id = users.id " +
                "WHERE posts.user_id = ?";

      return db.query(sql, [req.params.id]);
    })
    .then(function(result) {
      if (!result) return; /* already responded */
      var posts = result[0];
      res.status(200).json({
        success: true, status: 200,
        count: posts.length, data: posts
      });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── CREATE — POST /api/users ───────────────────────────────
   SQL: INSERT INTO users (name, email, role) VALUES (?, ?, ?)
   Returns 201 Created on success.
──────────────────────────────────────────────────────────── */
function createUser(req, res) {
  var name  = req.body.name;
  var email = req.body.email;
  var role  = req.body.role;

  /* Basic validation */
  if (!name || !email || !role) {
    return res.status(400).json({
      success: false, status: 400,
      error: "Bad Request",
      message: "Missing required fields: name, email, role"
    });
  }

  var allowedRoles = ["admin", "intern", "mentor"];
  if (allowedRoles.indexOf(role) === -1) {
    return res.status(400).json({
      success: false, status: 400,
      error: "Bad Request",
      message: "role must be: admin, intern, or mentor"
    });
  }

  var sql = "INSERT INTO users (name, email, role) VALUES (?, ?, ?)";

  db.query(sql, [name, email, role])
    .then(function(result) {
      var insertResult = result[0];

      /* Fetch the newly created user to return it */
      return db.query("SELECT * FROM users WHERE id = ?", [insertResult.insertId]);
    })
    .then(function(result) {
      var newUser = result[0][0];
      res.status(201).json({
        success: true, status: 201,
        message: "User created successfully.",
        data:    newUser
      });
    })
    .catch(function(err) {
      /* MySQL error 1062 = duplicate entry (UNIQUE constraint) */
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          success: false, status: 400,
          error: "Bad Request",
          message: "A user with that email already exists."
        });
      }
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── UPDATE — PUT /api/users/:id ────────────────────────────
   SQL: UPDATE users SET name=?, email=?, role=? WHERE id=?
   Only updates fields that were actually provided.
──────────────────────────────────────────────────────────── */
function updateUser(req, res) {
  var fields = [];  /* column names to update  */
  var values = [];  /* corresponding new values */

  if (req.body.name)  { fields.push("name = ?");  values.push(req.body.name);  }
  if (req.body.email) { fields.push("email = ?"); values.push(req.body.email); }
  if (req.body.role)  { fields.push("role = ?");  values.push(req.body.role);  }

  if (fields.length === 0) {
    return res.status(400).json({
      success: false, status: 400,
      error: "Bad Request",
      message: "Provide at least one field to update: name, email, role"
    });
  }

  /* Add the id at the end — it goes into the WHERE clause */
  values.push(req.params.id);

  var sql = "UPDATE users SET " + fields.join(", ") + " WHERE id = ?";

  db.query(sql, values)
    .then(function(result) {
      var updateResult = result[0];

      if (updateResult.affectedRows === 0) {
        return res.status(404).json({
          success: false, status: 404,
          error: "Not Found",
          message: "User with id " + req.params.id + " does not exist."
        });
      }

      /* Return the updated user */
      return db.query("SELECT * FROM users WHERE id = ?", [req.params.id]);
    })
    .then(function(result) {
      if (!result) return;
      res.status(200).json({
        success: true, status: 200,
        message: "User updated successfully.",
        data:    result[0][0]
      });
    })
    .catch(function(err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          success: false, status: 400,
          error: "Bad Request",
          message: "A user with that email already exists."
        });
      }
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── DELETE — DELETE /api/users/:id ─────────────────────────
   SQL: DELETE FROM users WHERE id = ?
   Because of ON DELETE CASCADE in the SQL schema,
   all posts by this user are automatically deleted too.
   Returns 204 No Content on success.
──────────────────────────────────────────────────────────── */
function deleteUser(req, res) {
  var sql = "DELETE FROM users WHERE id = ?";

  db.query(sql, [req.params.id])
    .then(function(result) {
      var deleteResult = result[0];

      if (deleteResult.affectedRows === 0) {
        return res.status(404).json({
          success: false, status: 404,
          error: "Not Found",
          message: "User with id " + req.params.id + " does not exist."
        });
      }

      res.status(204).send(); /* 204 No Content */
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

module.exports = {
  getAllUsers:   getAllUsers,
  getUserById:  getUserById,
  getUserPosts: getUserPosts,
  createUser:   createUser,
  updateUser:   updateUser,
  deleteUser:   deleteUser
};
