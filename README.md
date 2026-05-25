# DecodeLabs — Project 3: Database Integration (MySQL + XAMPP)
**Batch 2026 | Full Stack Development Internship**

---

## STEP 1 — Start XAMPP

1. Open **XAMPP Control Panel**
2. Click **Start** next to **Apache**
3. Click **Start** next to **MySQL**
4. Both should show green — that means the database is running

---

## STEP 2 — Import the Database

1. Open your browser → go to **http://localhost/phpmyadmin**
2. Click the **"Import"** tab at the top
3. Click **"Choose File"** → select the file: `sql/decodelabs_db.sql`
4. Scroll down → click the **"Go"** button
5. You should see a success message ✅

You can now click **"decodelabs_db"** on the left sidebar and see:
- **users** table — 3 rows of sample data
- **posts** table — 4 rows of sample data

---

## STEP 3 — Install Node Packages

Open your terminal in the project folder:

```bash
npm install
```

---

## STEP 4 — Check the .env File

Open `.env` — the default XAMPP settings are already filled in:

```
DB_HOST     = localhost
DB_PORT     = 3306
DB_USER     = root
DB_PASSWORD =
DB_NAME     = decodelabs_db
PORT        = 3000
```

> If you set a MySQL password in XAMPP, put it after `DB_PASSWORD =`
> Most XAMPP installs have NO password by default — leave it blank.

---

## STEP 5 — Run the Server

```bash
npm start
```

You should see:
```
✅ MySQL Connected! (XAMPP)
╔══════════════════════════════════════════════════╗
║  DecodeLabs Project 3 — MySQL Integration        ║
║  Server:   http://localhost:3000                 ║
║  Database: decodelabs_db (XAMPP MySQL)           ║
╚══════════════════════════════════════════════════╝
```

---

## STEP 6 — Test with Thunder Client

### GET all users
```
GET http://localhost:3000/api/users
```

### GET one user
```
GET http://localhost:3000/api/users/1
```

### GET users filtered by role
```
GET http://localhost:3000/api/users?role=intern
```

### GET all posts by a user
```
GET http://localhost:3000/api/users/1/posts
```

### CREATE a user (POST)
- Method: `POST`
- URL: `http://localhost:3000/api/users`
- Body → JSON:
```json
{
  "name":  "Moyin Dev",
  "email": "moyin@decodelabs.tech",
  "role":  "intern"
}
```

### CREATE a post (POST)
- Method: `POST`
- URL: `http://localhost:3000/api/posts`
- Body → JSON:
```json
{
  "title":   "My first MySQL post",
  "body":    "This is stored in a real database!",
  "user_id": 1
}
```

### UPDATE a user (PUT)
- Method: `PUT`
- URL: `http://localhost:3000/api/users/1`
- Body → JSON:
```json
{
  "name": "Updated Name"
}
```

### DELETE a user (DELETE)
```
DELETE http://localhost:3000/api/users/2
```
> Note: All posts by this user are deleted automatically (CASCADE)

---

## Folder Structure

```
project3-mysql/
├── .env                      ← DB credentials (never share!)
├── .gitignore
├── server.js                 ← Entry point
├── package.json
├── sql/
│   └── decodelabs_db.sql     ← Run this in phpMyAdmin FIRST
├── config/
│   └── db.js                 ← MySQL connection (The Bridge)
├── controllers/
│   ├── userController.js     ← All SQL CRUD for users
│   └── postController.js     ← All SQL CRUD for posts
├── routes/
│   ├── userRoutes.js
│   └── postRoutes.js
└── middleware/
    └── errorHandler.js
```

---

## What Changed from Project 2

| Project 2                    | Project 3                            |
|------------------------------|--------------------------------------|
| `data/db.js` (JS array)      | MySQL database via XAMPP             |
| Data lost on server restart  | Data saved permanently               |
| No schema                    | SQL table with NOT NULL, UNIQUE, ENUM|
| No relationships             | Foreign Key + JOIN queries           |
| Manual ID counter            | AUTO_INCREMENT in MySQL              |
| `npm install express cors`   | Added `mysql2 dotenv`                |
