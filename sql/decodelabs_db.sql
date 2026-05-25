-- ═══════════════════════════════════════════════════════════
-- decodelabs_db.sql
-- DecodeLabs Project 3 — Database Setup File
--
-- HOW TO USE:
--   1. Open phpMyAdmin (localhost/phpmyadmin)
--   2. Click "Import" tab at the top
--   3. Choose this file → click "Go"
--   Done! Database and tables are created automatically.
-- ═══════════════════════════════════════════════════════════


-- ── STEP 1: Create the database ─────────────────────────────
CREATE DATABASE IF NOT EXISTS decodelabs_db;

-- Tell MySQL to use this database for everything below
USE decodelabs_db;


-- ── STEP 2: Create the users table ──────────────────────────
--
-- PDF Concept: "The Database is the Final Source of Truth"
--   NOT NULL  → field cannot be left empty
--   UNIQUE    → no two users can share the same email
--   ENUM      → only specific values are allowed for role
--   CHECK     → enforces a rule on the value
--
CREATE TABLE IF NOT EXISTS users (
  id         INT          AUTO_INCREMENT PRIMARY KEY,  -- Primary Key
  name       VARCHAR(50)  NOT NULL,                    -- NOT NULL
  email      VARCHAR(100) NOT NULL UNIQUE,             -- NOT NULL + UNIQUE
  role       ENUM('admin','intern','mentor')            -- CHECK constraint
             NOT NULL DEFAULT 'intern',
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
             ON UPDATE CURRENT_TIMESTAMP
);


-- ── STEP 3: Create the posts table ──────────────────────────
--
-- PDF Concept: "One-to-Many Relationship"
--   One User can have MANY Posts
--   user_id is the FOREIGN KEY — the "structural glue"
--   REFERENCES users(id) → points back to the users table
--   ON DELETE CASCADE → if a user is deleted,
--                       all their posts are deleted too
--
CREATE TABLE IF NOT EXISTS posts (
  id         INT           AUTO_INCREMENT PRIMARY KEY, -- Primary Key
  title      VARCHAR(120)  NOT NULL,                   -- NOT NULL
  body       TEXT          NOT NULL,                   -- NOT NULL
  user_id    INT           NOT NULL,                   -- Foreign Key
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
             ON UPDATE CURRENT_TIMESTAMP,

  -- This is the FOREIGN KEY constraint
  CONSTRAINT fk_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);


-- ── STEP 4: Insert sample data ───────────────────────────────
-- So you have something to test with right away

INSERT INTO users (name, email, role) VALUES
  ('Ada Lovelace',  'ada@decodelabs.tech',   'admin'),
  ('Alan Turing',   'alan@decodelabs.tech',  'intern'),
  ('Grace Hopper',  'grace@decodelabs.tech', 'mentor');

INSERT INTO posts (title, body, user_id) VALUES
  ('Welcome to DecodeLabs',      'This is our first post stored in MySQL!',   1),
  ('My first API endpoint',      'I built a GET /users route in Project 2.',  2),
  ('Understanding SQL',          'SELECT, INSERT, UPDATE, DELETE — the basics.', 3),
  ('Foreign Keys explained',     'user_id in posts points to id in users.',   1);


-- ── Done! ────────────────────────────────────────────────────
-- You should now see:
--   Database: decodelabs_db
--   Tables:   users (3 rows), posts (4 rows)
