const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3002;

// In-memory storage (for demo purposes)
let users = [];
let userProfiles = {};
let studentProgress = {};
let emergencyAlerts = [];
let panicLogs = [];
let drills = {};

// JWT secret (in production, use environment variable)
const JWT_SECRET = "your-secret-key";

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
    ],
    credentials: true,
  })
);
app.use(express.json());

// User Roles
const USER_ROLES = {
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN: "admin",
  PARENT: "parent",
  GOVERNMENT: "government",
};

// Helper function to authenticate user
function authenticateUser(req) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return { user: null, error: "No access token provided" };
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    return { user: decoded, error: null };
  } catch (error) {
    return { user: null, error: "Invalid access token" };
  }
}

// Auth Routes
app.post("/auth/register", async (req, res) => {
  try {
    const { email, password, name, role, institution, region, parentEmail } =
      req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!Object.values(USER_ROLES).includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    // Check if user already exists
    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Create user
    const userId = Date.now().toString();
    const user = {
      id: userId,
      email,
      name,
      role,
      institution: institution || "",
      region: region || "",
      parentEmail: parentEmail || "",
      points: 0,
      badges: [],
      level: 1,
      completedLessons: [],
      drillResults: [],
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    users.push(user);
    userProfiles[userId] = user;

    // Initialize role-specific data
    if (role === USER_ROLES.STUDENT) {
      studentProgress[userId] = {
        totalPoints: 0,
        completedModules: [],
        badges: [],
        level: 1,
        streak: 0,
        lastActivity: new Date().toISOString(),
      };
    }

    // Generate JWT token
    const token = jwt.sign({ id: userId, email, role }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      user: { id: userId, email, user_metadata: { name, role } },
      session: { access_token: token },
      userData: { ...user, role }, // Ensure role is explicitly included
      message: "Registration successful",
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      user: {
        id: user.id,
        email,
        user_metadata: { name: user.name, role: user.role },
      },
      session: { access_token: token },
      userData: { ...userProfiles[user.id], role: user.role }, // Ensure role is included
      message: "Login successful",
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// User Profile
app.get("/user/profile", (req, res) => {
  const { user, error } = authenticateUser(req);
  if (error) {
    return res.status(401).json({ error });
  }

  const userData = userProfiles[user.id];
  if (!userData) {
    return res.status(404).json({ error: "User data not found" });
  }

  res.json({ userData });
});

// Modules
app.get("/modules", (req, res) => {
  const modules = {
    earthquake: {
      id: "earthquake",
      title: "Earthquake Safety",
      icon: "🌍",
      difficulty: "Beginner",
      duration: "15 min",
      points: 100,
      lessons: [
        { id: 1, title: "Understanding Earthquakes", completed: false },
        { id: 2, title: "Drop, Cover, Hold", completed: false },
        { id: 3, title: "Emergency Kit Preparation", completed: false },
      ],
    },
    fire: {
      id: "fire",
      title: "Fire Safety",
      icon: "🔥",
      difficulty: "Beginner",
      duration: "12 min",
      points: 100,
      lessons: [
        { id: 1, title: "Fire Prevention", completed: false },
        { id: 2, title: "Evacuation Routes", completed: false },
        { id: 3, title: "Using Fire Extinguishers", completed: false },
      ],
    },
  };

  res.json({ modules: Object.values(modules) });
});

// Leaderboard
app.get("/leaderboard", (req, res) => {
  const { user, error } = authenticateUser(req);
  if (error) {
    return res.status(401).json({ error });
  }

  // Get all users with their profiles
  const leaderboard = users
    .filter((u) => u.role === USER_ROLES.STUDENT)
    .map((u) => {
      const profile = userProfiles[u.id] || {};
      return {
        id: u.id,
        name: u.name,
        points: profile.points || 0,
        level: profile.level || 1,
        badges: profile.badges || [],
        institution: u.institution || "",
      };
    })
    .sort((a, b) => b.points - a.points);

  res.json({ leaderboard });
});

// Lesson Complete
app.post("/lesson/complete", (req, res) => {
  const { user, error } = authenticateUser(req);
  if (error) {
    return res.status(401).json({ error });
  }

  const { moduleId, lessonId, score } = req.body;

  if (!moduleId || !lessonId || score === undefined) {
    return res
      .status(400)
      .json({ error: "Missing required fields: moduleId, lessonId, score" });
  }

  const userData = userProfiles[user.id];
  if (!userData) {
    return res.status(404).json({ error: "User data not found" });
  }

  // Update completed lessons
  const lessonKey = `${moduleId}:${lessonId}`;
  if (!userData.completedLessons.includes(lessonKey)) {
    userData.completedLessons.push(lessonKey);
  }

  // Award points based on score
  const pointsEarned = Math.round(score * 10); // Example: score 85 gives 850 points
  userData.points = (userData.points || 0) + pointsEarned;

  // Check for level up
  const newLevel = Math.floor(userData.points / 1000) + 1;
  if (newLevel > userData.level) {
    userData.level = newLevel;
  }

  // Award badges based on progress
  const newBadges = [];
  if (userData.points >= 500 && !userData.badges.includes("achiever")) {
    userData.badges.push("achiever");
    newBadges.push("achiever");
  }
  if (userData.points >= 1000 && !userData.badges.includes("expert")) {
    userData.badges.push("expert");
    newBadges.push("expert");
  }
  if (
    userData.completedLessons.length >= 5 &&
    !userData.badges.includes("consistent")
  ) {
    userData.badges.push("consistent");
    newBadges.push("consistent");
  }

  res.json({
    totalPoints: userData.points,
    level: userData.level,
    newBadges,
    message: "Lesson completed successfully",
  });
});

// Drill Submit
app.post("/drill/submit", (req, res) => {
  const { user, error } = authenticateUser(req);
  if (error) {
    return res.status(401).json({ error });
  }

  const { drillType, score, timeTaken, answers } = req.body;

  if (
    !drillType ||
    score === undefined ||
    timeTaken === undefined ||
    !answers
  ) {
    return res.status(400).json({
      error: "Missing required fields: drillType, score, timeTaken, answers",
    });
  }

  const userData = userProfiles[user.id];
  if (!userData) {
    return res.status(404).json({ error: "User data not found" });
  }

  // Save drill result
  const drillResult = {
    drillType,
    score,
    timeTaken,
    answers,
    submittedAt: new Date().toISOString(),
  };

  if (!userData.drillResults) {
    userData.drillResults = [];
  }
  userData.drillResults.push(drillResult);

  // Award points for good performance
  if (score >= 80) {
    const pointsEarned = Math.round(score * 5); // Example: score 80 gives 400 points
    userData.points = (userData.points || 0) + pointsEarned;
  }

  // Award drill master badge
  if (score >= 90 && !userData.badges.includes("drill_master")) {
    userData.badges.push("drill_master");
  }

  res.json({
    message: "Drill result submitted successfully",
    pointsEarned: score >= 80 ? Math.round(score * 5) : 0,
    totalPoints: userData.points,
  });
});

// Alerts Management - GET is public for viewing, POST is restricted to government
app.get("/api/alerts", (req, res) => {
  // Allow public access to view alerts (no authentication required)
  res.json(emergencyAlerts);
});

app.post("/api/alerts", (req, res) => {
  const { user, error } = authenticateUser(req);
  if (error) {
    return res.status(401).json({ error });
  }

  // Only government users can manage alerts
  if (user.role !== USER_ROLES.GOVERNMENT) {
    return res
      .status(403)
      .json({ error: "Access denied. Government role required." });
  }

  const alerts = req.body;
  if (!Array.isArray(alerts)) {
    return res.status(400).json({ error: "Alerts must be an array" });
  }

  // Update emergency alerts
  emergencyAlerts = alerts;

  res.json({ message: "Alerts updated successfully", alerts: emergencyAlerts });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "DPRES Local API Server is running",
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Local API server running on http://localhost:${PORT}`);
  console.log("Available endpoints:");
  console.log("  POST /auth/register");
  console.log("  POST /auth/login");
  console.log("  GET /user/profile");
  console.log("  GET /modules");
  console.log("  GET /leaderboard");
  console.log("  POST /lesson/complete");
  console.log("  POST /drill/submit");
  console.log("  GET /api/alerts");
  console.log("  POST /api/alerts");
  console.log("  GET /health");
});
