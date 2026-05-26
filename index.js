const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

// Configuration
const SECRET_KEY = "mysecretkey";

// Sample Users
const users = [
  { id: 1, username: "admin", password: "admin123", role: "admin" },
  { id: 2, username: "user", password: "user123", role: "user" }
];

// ======================
// JWT Authentication Middleware
// ======================
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  });
}

// ======================
// Routes
// ======================

// Login Route
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    SECRET_KEY,
    { expiresIn: "1h" }
  );

  res.json({ 
    message: "Login successful",
    token 
  });
});

// Protected Route - Any authenticated user
app.get("/profile", authenticateToken, (req, res) => {
  res.json({ 
    message: "Welcome to your profile",
    user: req.user 
  });
});

// Admin Only Route
app.get("/admin", authenticateToken, (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: Admin only" });
  }
  
  res.json({ message: "Welcome Admin!" });
});

// Test Route
app.get("/", (req, res) => {
  res.json({ message: "JWT Auth Lab is running!" });
});

// Start Server
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});