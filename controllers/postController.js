/* ─────────────────────────────────────────────────────────
   controllers/postController.js
   CRUD for Posts — uses SQL JOIN to include author info.
───────────────────────────────────────────────────────── */

var db = require("../config/db");

/* ── READ ALL — GET /api/posts ──────────────────────────────
   JOIN pulls the author's name and email alongside each post
──────────────────────────────────────────────────────────── */
function getAllPosts(req, res) {
  var sql = "SELECT posts.*, users.name AS author_name, users.email AS author_email " +
            "FROM posts " +
            "JOIN users ON posts.user_id = users.id " +
            "ORDER BY posts.created_at DESC";

  db.query(sql, [])
    .then(function(result) {
      var rows = result[0];
      res.status(200).json({
        success: true, status: 200,
        count: rows.length, data: rows
      });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── READ ONE — GET /api/posts/:id ──────────────────────────*/
function getPostById(req, res) {
  var sql = "SELECT posts.*, users.name AS author_name, users.email AS author_email " +
            "FROM posts " +
            "JOIN users ON posts.user_id = users.id " +
            "WHERE posts.id = ?";

  db.query(sql, [req.params.id])
    .then(function(result) {
      var rows = result[0];
      if (rows.length === 0) {
        return res.status(404).json({
          success: false, status: 404,
          error: "Not Found",
          message: "Post with id " + req.params.id + " does not exist."
        });
      }
      res.status(200).json({ success: true, status: 200, data: rows[0] });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── CREATE — POST /api/posts ───────────────────────────────*/
function createPost(req, res) {
  var title   = req.body.title;
  var body    = req.body.body;
  var user_id = req.body.user_id;

  if (!title || !body || !user_id) {
    return res.status(400).json({
      success: false, status: 400,
      error: "Bad Request",
      message: "Missing required fields: title, body, user_id"
    });
  }

  /* Semantic check — does this user actually exist? */
  db.query("SELECT id FROM users WHERE id = ?", [user_id])
    .then(function(result) {
      var users = result[0];
      if (users.length === 0) {
        return res.status(400).json({
          success: false, status: 400,
          error: "Bad Request",
          message: "User with id " + user_id + " does not exist."
        });
      }

      var sql = "INSERT INTO posts (title, body, user_id) VALUES (?, ?, ?)";
      return db.query(sql, [title, body, user_id]);
    })
    .then(function(result) {
      if (!result) return;
      var insertId = result[0].insertId;

      /* Return the new post with author info */
      var sql = "SELECT posts.*, users.name AS author_name " +
                "FROM posts JOIN users ON posts.user_id = users.id " +
                "WHERE posts.id = ?";
      return db.query(sql, [insertId]);
    })
    .then(function(result) {
      if (!result) return;
      res.status(201).json({
        success: true, status: 201,
        message: "Post created successfully.",
        data: result[0][0]
      });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── UPDATE — PUT /api/posts/:id ────────────────────────────*/
function updatePost(req, res) {
  var fields = [];
  var values = [];

  if (req.body.title) { fields.push("title = ?"); values.push(req.body.title); }
  if (req.body.body)  { fields.push("body = ?");  values.push(req.body.body);  }

  if (fields.length === 0) {
    return res.status(400).json({
      success: false, status: 400,
      error: "Bad Request",
      message: "Provide at least one field to update: title, body"
    });
  }

  values.push(req.params.id);
  var sql = "UPDATE posts SET " + fields.join(", ") + " WHERE id = ?";

  db.query(sql, values)
    .then(function(result) {
      if (result[0].affectedRows === 0) {
        return res.status(404).json({
          success: false, status: 404,
          error: "Not Found",
          message: "Post with id " + req.params.id + " does not exist."
        });
      }
      return db.query("SELECT * FROM posts WHERE id = ?", [req.params.id]);
    })
    .then(function(result) {
      if (!result) return;
      res.status(200).json({
        success: true, status: 200,
        message: "Post updated successfully.",
        data: result[0][0]
      });
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

/* ── DELETE — DELETE /api/posts/:id ─────────────────────────*/
function deletePost(req, res) {
  db.query("DELETE FROM posts WHERE id = ?", [req.params.id])
    .then(function(result) {
      if (result[0].affectedRows === 0) {
        return res.status(404).json({
          success: false, status: 404,
          error: "Not Found",
          message: "Post with id " + req.params.id + " does not exist."
        });
      }
      res.status(204).send();
    })
    .catch(function(err) {
      res.status(500).json({ success: false, status: 500, error: err.message });
    });
}

module.exports = {
  getAllPosts:  getAllPosts,
  getPostById: getPostById,
  createPost:  createPost,
  updatePost:  updatePost,
  deletePost:  deletePost
};
